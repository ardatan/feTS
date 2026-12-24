import meta from "../../../src/pages/_meta.ts";
import client_meta from "../../../src/pages/client/_meta.ts";
import server_meta from "../../../src/pages/server/_meta.ts";
import server_integrations_meta from "../../../src/pages/server/integrations/_meta.ts";
export const pageMap = [{
  data: meta
}, {
  name: "client",
  route: "/client",
  children: [{
    data: client_meta
  }, {
    name: "client-configuration",
    route: "/client/client-configuration",
    frontMatter: {
      "sidebarTitle": "Client Configuration"
    }
  }, {
    name: "error-handling",
    route: "/client/error-handling",
    frontMatter: {
      "sidebarTitle": "Error Handling"
    }
  }, {
    name: "inferring-schema-types",
    route: "/client/inferring-schema-types",
    frontMatter: {
      "sidebarTitle": "Inferring Schema Types"
    }
  }, {
    name: "plugins",
    route: "/client/plugins",
    frontMatter: {
      "sidebarTitle": "Plugins"
    }
  }, {
    name: "quick-start",
    route: "/client/quick-start",
    frontMatter: {
      "sidebarTitle": "Quick Start"
    }
  }, {
    name: "request-params",
    route: "/client/request-params",
    frontMatter: {
      "sidebarTitle": "Request Params"
    }
  }]
}, {
  name: "index",
  route: "/",
  frontMatter: {
    "title": "Home",
    "description": "Build and consume REST APIs with ease. No more compromises on type safety in client-server communication. All thanks to TypeScript and OpenAPI."
  }
}, {
  name: "server",
  route: "/server",
  children: [{
    data: server_meta
  }, {
    name: "comparison",
    route: "/server/comparison",
    frontMatter: {
      "sidebarTitle": "Comparison"
    }
  }, {
    name: "cookies",
    route: "/server/cookies",
    frontMatter: {
      "sidebarTitle": "Cookies"
    }
  }, {
    name: "cors",
    route: "/server/cors",
    frontMatter: {
      "sidebarTitle": "Cors"
    }
  }, {
    name: "error-handling",
    route: "/server/error-handling",
    frontMatter: {
      "sidebarTitle": "Error Handling"
    }
  }, {
    name: "integrations",
    route: "/server/integrations",
    children: [{
      data: server_integrations_meta
    }, {
      name: "aws-lambda",
      route: "/server/integrations/aws-lambda",
      frontMatter: {
        "sidebarTitle": "Aws Lambda"
      }
    }, {
      name: "azure-functions",
      route: "/server/integrations/azure-functions",
      frontMatter: {
        "sidebarTitle": "Azure Functions"
      }
    }, {
      name: "bun",
      route: "/server/integrations/bun",
      frontMatter: {
        "sidebarTitle": "Bun"
      }
    }, {
      name: "cloudflare-workers",
      route: "/server/integrations/cloudflare-workers",
      frontMatter: {
        "sidebarTitle": "Cloudflare Workers"
      }
    }, {
      name: "deno",
      route: "/server/integrations/deno",
      frontMatter: {
        "sidebarTitle": "Deno"
      }
    }, {
      name: "fastify",
      route: "/server/integrations/fastify",
      frontMatter: {
        "sidebarTitle": "Fastify"
      }
    }, {
      name: "gcp",
      route: "/server/integrations/gcp",
      frontMatter: {
        "sidebarTitle": "Gcp"
      }
    }, {
      name: "nextjs",
      route: "/server/integrations/nextjs",
      frontMatter: {
        "sidebarTitle": "Nextjs"
      }
    }, {
      name: "node-http",
      route: "/server/integrations/node-http",
      frontMatter: {
        "sidebarTitle": "Node HTTP"
      }
    }, {
      name: "uwebsockets",
      route: "/server/integrations/uwebsockets",
      frontMatter: {
        "sidebarTitle": "Uwebsockets"
      }
    }]
  }, {
    name: "openapi",
    route: "/server/openapi",
    frontMatter: {
      "sidebarTitle": "Openapi"
    }
  }, {
    name: "plugins",
    route: "/server/plugins",
    frontMatter: {
      "sidebarTitle": "Plugins"
    }
  }, {
    name: "programmatic-schemas",
    route: "/server/programmatic-schemas",
    frontMatter: {
      "sidebarTitle": "Programmatic Schemas"
    }
  }, {
    name: "quick-start",
    route: "/server/quick-start",
    frontMatter: {
      "sidebarTitle": "Quick Start"
    }
  }, {
    name: "router-composition",
    route: "/server/router-composition",
    frontMatter: {
      "sidebarTitle": "Router Composition"
    }
  }, {
    name: "testing",
    route: "/server/testing",
    frontMatter: {
      "sidebarTitle": "Testing"
    }
  }, {
    name: "type-safety-and-validation",
    route: "/server/type-safety-and-validation",
    frontMatter: {
      "sidebarTitle": "Type Safety and Validation"
    }
  }]
}];