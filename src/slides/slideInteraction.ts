import interactionCss from "./slideInteraction.raw.css?raw";
import interactionJs from "./slideInteraction.raw.js?raw";

export function injectInteraction(html: string): string {
  const styleTag = `<style>${interactionCss}</style>`;
  const scriptTag = `<script>${interactionJs}</` + "script>";

  if (html.includes("</head>")) {
    html = html.replace("</head>", `${styleTag}</head>`);
  } else if (html.includes("<body")) {
    html = html.replace("<body", `${styleTag}<body`);
  } else {
    html = styleTag + html;
  }

  if (html.includes("</body>")) {
    html = html.replace("</body>", `${scriptTag}</body>`);
  } else {
    html = html + scriptTag;
  }

  return html;
}
