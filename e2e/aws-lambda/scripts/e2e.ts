import { runTests } from '@e2e/shared-scripts';
import { createAwsLambdaDeployment } from './createAwsLambdaDeployment.ts';

runTests(createAwsLambdaDeployment())
  .then(() => {
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
