
  # Language support inquiry

  This is a code bundle for Language support inquiry. The original project is available at https://www.figma.com/design/eKJ5ZvMjDuhCpahPnjbcNi/Language-support-inquiry.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  ## Testing

  Unit tests use [Vitest](https://vitest.dev/).

  Run `npm test` to run the test suite once.

  Run `npm run coverage` to run the tests with a coverage report.

  The application's business logic (auth, filtering, ranking, aggregate stats
  and chart-data derivations) lives in `src/app/lib` so it can be unit tested
  independently of the React components.
  