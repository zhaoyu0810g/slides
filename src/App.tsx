import { memo } from "react";
import { SimpleSlides } from "./slides/SimpleSlides";
import sampleData from "./slides/data/sample.json";

export const App = memo(() => {
  return <SimpleSlides data={sampleData} />;
});
App.displayName = "App";
