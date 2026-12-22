import { useEffect, useRef } from 'react';
import { code } from './constants';
import { nightOwlTheme } from './theme';

type Monaco = typeof import('monaco-editor');
type SandboxFactory = typeof import('@typescript/sandbox');

interface SandboxModel {
  sandboxFactory: SandboxFactory;
  monaco: Monaco;
  ts: typeof import('typescript');
}

let instance: Promise<SandboxModel> | undefined;

const sandboxSingleton = (): Promise<SandboxModel> => {
  if (instance) {
    return instance;
  }
  return (instance = loadSandbox());
};

function loadSandbox(): Promise<SandboxModel> {
  return new Promise((resolve, reject): void => {
    // First set up the VSCode loader in a script tag
    const getLoaderScript = document.createElement('script');
    document.head.append(getLoaderScript);
    getLoaderScript.src = 'https://www.typescriptlang.org/js/vs.loader.js';
    getLoaderScript.async = true;
    getLoaderScript.onload = () => {
      // Now the loader is ready, tell require where it can get the version of monaco, and the sandbox
      // This version uses the latest version of the sandbox, which is used on the TypeScript website

      // For the monaco version you can use unpkg or the TypeScript web infra CDN
      // You can see the available releases for TypeScript here:
      // https://typescript.azureedge.net/indexes/releases.json
      const require = globalThis.require as any;

      require.config({
        paths: {
          vs: 'https://typescript.azureedge.net/cdn/5.2.2/monaco/min/vs',
          sandbox: 'https://www.typescriptlang.org/js/sandbox',
        },
        // This is something you need for monaco to work
        ignoreDuplicateModules: ['vs/editor/editor.main'],
      });

      // Grab a copy of monaco, TypeScript and the sandbox
      require(['vs/editor/editor.main', 'sandbox/index', 'vs/language/typescript/tsWorker'], (
        monaco: Monaco,
        sandboxFactory: SandboxFactory,
        _tsWorker: unknown,
      ) => {
        resolve({ monaco, sandboxFactory, ts: (window as any).ts });
      }, () => {
        reject(new Error('Could not get all the dependencies of sandbox set up!'));
      });
    };
  });
}

// The TypeScript sandbox registers acquired .d.ts files with monaco.Uri.file()
// after already prefixing "file://". Monaco then encodes that as
// file:///file%3A///node_modules/..., so the worker cannot read fets types and
// hover shows no inferred response type.
function keepSandboxLibraryUris(monaco: Monaco) {
  const uriApi = monaco.Uri as Monaco['Uri'] & {
    file(path: string): ReturnType<Monaco['Uri']['parse']>;
  };
  const originalFile = uriApi.file.bind(uriApi);
  uriApi.file = (path: string) =>
    path.startsWith('file://') ? monaco.Uri.parse(path) : originalFile(path);
}

function sleep(ms: number) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

function successResPosition(
  monaco: Monaco,
  editor: ReturnType<Monaco['editor']['getEditors']>[number],
) {
  const model = editor.getModel();
  if (!model) {
    return undefined;
  }

  const declaration = model.findMatches('const successRes', false, false, true, null, false)[0];
  if (!declaration) {
    return undefined;
  }

  const line = declaration.range.startLineNumber;
  const column = model.getLineContent(line).indexOf('successRes') + 1;
  if (column < 1) {
    return undefined;
  }

  return new monaco.Position(line, column);
}

function hoverText() {
  return document.querySelector('.monaco-hover')?.textContent ?? '';
}

function hasInferredUserType(typeText: string) {
  return typeText.includes('successRes') && typeText.includes('user') && !/\bany\b/.test(typeText);
}

async function waitForAcquiredTypes(monaco: Monaco, isCancelled: () => boolean) {
  const started = Date.now();
  let lastCount = monaco.editor.getModels().length;
  let stableSince = Date.now();

  while (!isCancelled() && Date.now() - started < 15000) {
    const models = monaco.editor.getModels();
    const hasFets = models.some(model => model.uri.path.includes('/node_modules/fets/'));
    if (models.length !== lastCount) {
      lastCount = models.length;
      stableSince = Date.now();
    } else if (hasFets && Date.now() - stableSince >= 600) {
      return;
    }
    await sleep(100);
  }
}

function inputErrorCount(
  monaco: Monaco,
  editor: ReturnType<Monaco['editor']['getEditors']>[number],
) {
  const model = editor.getModel();
  if (!model) {
    return 0;
  }
  return monaco.editor
    .getModelMarkers({ resource: model.uri })
    .filter(marker => marker.severity === monaco.MarkerSeverity.Error).length;
}

// fets types and the DOM libs arrive after the first typecheck. Until then the
// sample reports missing names and an excessively deep instantiation, so keep
// the loading state up until those errors have cleared and stayed clear.
async function waitForCleanDiagnostics(
  monaco: Monaco,
  editor: ReturnType<Monaco['editor']['getEditors']>[number],
  isCancelled: () => boolean,
) {
  const started = Date.now();
  let sawErrors = false;
  let cleanSince: number | undefined;

  while (!isCancelled() && Date.now() - started < 25000) {
    const errorCount = inputErrorCount(monaco, editor);
    if (errorCount > 0) {
      sawErrors = true;
      cleanSince = undefined;
    } else if (sawErrors || Date.now() - started > 1500) {
      cleanSince ??= Date.now();
      if (Date.now() - cleanSince >= 800) {
        return;
      }
    }
    await sleep(100);
  }
}

async function showHoverAt(
  editor: ReturnType<Monaco['editor']['getEditors']>[number],
  position: InstanceType<Monaco['Position']>,
) {
  editor.focus();
  editor.setPosition(position);
  editor.revealPositionInCenterIfOutsideViewport(position);
  await editor.getAction('editor.action.showHover')?.run();
}

function hideHover(editor: ReturnType<Monaco['editor']['getEditors']>[number]) {
  // Monaco 5.2.2 keeps a keyboard hover open until it is dismissed explicitly.
  const hover = editor.getContribution('editor.contrib.hover') as {
    _hideWidgets?: () => void;
  } | null;
  hover?._hideWidgets?.();
}

export function Editor() {
  const monacoElementRef = useRef<HTMLDivElement>(null);
  const monacoLoadingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadingElement = monacoLoadingRef.current!;
    let cancelled = false;

    if (window.innerWidth < 1024) {
      loadingElement.parentElement!.remove();
      return;
    }

    sandboxSingleton()
      .then(async ({ monaco, sandboxFactory, ts }) => {
        if (cancelled) {
          return;
        }

        const monacoEl = monacoElementRef.current!;
        keepSandboxLibraryUris(monaco);

        // Create a sandbox and embed it into the div #monaco-editor-embed
        const sandboxConfig: Parameters<SandboxFactory['createTypeScriptSandbox']>[0] = {
          text: code,
          compilerOptions: {
            lib: ['esnext', 'dom'],
            skipLibCheck: true,
            // The sample includes a full OpenAPI document, which exceeds the
            // language-service size limit unless this is set.
            disableSizeLimit: true,
          } as Parameters<SandboxFactory['createTypeScriptSandbox']>[0]['compilerOptions'],
          domID: monacoEl.id,
          monacoSettings: {
            automaticLayout: true,
            // @ts-expect-error -- theme exists
            theme: 'night-owl',
            hover: { above: false },
          },
          // @ts-expect-error -- logger exists
          logger: {
            // disable logging from the sandbox
            log: () => {},
          },
        };
        monaco.editor.defineTheme('night-owl', nightOwlTheme as any);
        sandboxFactory.createTypeScriptSandbox(sandboxConfig, monaco, ts);
        const [editor] = monaco.editor.getEditors();
        editor.trigger('fold', 'editor.foldLevel2', {});

        await waitForAcquiredTypes(monaco, () => cancelled);
        if (cancelled) {
          return;
        }

        await waitForCleanDiagnostics(monaco, editor, () => cancelled);
        if (cancelled) {
          return;
        }

        loadingElement.remove();
        monacoEl.classList.remove('opacity-0');

        const position = successResPosition(monaco, editor);
        if (!position) {
          return;
        }

        // The first hover request can take a while. Asking again cancels it,
        // so only reopen the widget if it resolved as any or was closed after
        // it had already appeared.
        await showHoverAt(editor, position);
        const started = Date.now();
        let sawWidget = false;
        while (!cancelled && Date.now() - started < 25000) {
          const text = hoverText();
          const hover = document.querySelector('.monaco-hover');
          const open = Boolean(hover && !hover.classList.contains('hidden'));
          if (open) {
            sawWidget = true;
          }
          if (hasInferredUserType(text)) {
            break;
          }
          await sleep(200);
          if (/\bany\b/.test(hoverText()) || (sawWidget && !open)) {
            await showHoverAt(editor, position);
            sawWidget = false;
          }
        }

        if (!cancelled && hasInferredUserType(hoverText())) {
          const dismiss = editor.onMouseMove(() => {
            hideHover(editor);
            dismiss.dispose();
          });
        }
      })
      .catch(error => {
        console.error(error);
        loadingElement.remove();
        monacoElementRef.current?.classList.remove('opacity-0');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative min-h-[50vh] max-lg:hidden dark:drop-shadow-[24px_20px_30px_rgba(24,134,255,.2)]">
      <div
        ref={monacoLoadingRef}
        className="absolute inset-0 flex flex-col items-center justify-center gap-8 bg-[#011627] text-gray-100"
      >
        <span className="text-2xl">Preview editor is loading...</span>
        <Spinner />
      </div>
      <div
        className="h-full opacity-0 transition-opacity duration-300"
        id="monaco-editor-embed"
        ref={monacoElementRef}
      />
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-16 w-16 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
