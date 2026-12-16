import type { APIRoute } from "astro";
import satori from "satori";
import sharp from "sharp";
import { fontData, experimental_getFontFileURL } from "astro:assets";
import { getFontPathByWeight } from "@/utils/getFontPathByWeight";
import config from "@/config";

export const GET: APIRoute = async context => {
  const robotoFonts = fontData["--font-roboto"];
  const merriweatherFonts = fontData["--font-merriweather"];
  const regularRobotoPath = getFontPathByWeight(robotoFonts, 400);
  const boldRobotoPath = getFontPathByWeight(robotoFonts, 700);
  const regularMerriweatherPath = getFontPathByWeight(merriweatherFonts, 400);
  const boldMerriweatherPath = getFontPathByWeight(merriweatherFonts, 700);

  if (
    regularRobotoPath === undefined ||
    boldRobotoPath === undefined ||
    regularMerriweatherPath === undefined ||
    boldMerriweatherPath === undefined
  ) {
    throw new Error("Cannot find the font path.");
  }

  const [
    regularRobotoData,
    boldRobotoData,
    regularMerriweatherData,
    boldMerriweatherData,
  ] = await Promise.all([
    fetch(experimental_getFontFileURL(regularRobotoPath, context.url)).then(
      res => res.arrayBuffer()
    ),
    fetch(experimental_getFontFileURL(boldRobotoPath, context.url)).then(res =>
      res.arrayBuffer()
    ),
    fetch(
      experimental_getFontFileURL(regularMerriweatherPath, context.url)
    ).then(res => res.arrayBuffer()),
    fetch(experimental_getFontFileURL(boldMerriweatherPath, context.url)).then(
      res => res.arrayBuffer()
    ),
  ]);

  const svg = await satori(
    {
      key: null,
      type: "div",
      props: {
        style: {
          background: "#fefbfb",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Roboto",
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                position: "absolute",
                top: "-1px",
                right: "-1px",
                boxSizing: "border-box",
                border: "4px solid #000",
                background: "#ecebeb",
                opacity: "0.9",
                borderRadius: "4px",
                display: "flex",
                justifyContent: "center",
                margin: "2.5rem",
                width: "88%",
                height: "80%",
              },
            },
          },
          {
            type: "div",
            props: {
              style: {
                position: "relative",
                boxSizing: "border-box",
                border: "4px solid #000",
                background: "#fefbfb",
                borderRadius: "4px",
                display: "flex",
                justifyContent: "center",
                margin: "2rem",
                width: "88%",
                height: "80%",
              },
              children: {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    margin: "20px",
                    width: "90%",
                    height: "90%",
                  },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: {
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          alignItems: "center",
                          height: "90%",
                          maxHeight: "90%",
                          overflow: "hidden",
                          textAlign: "center",
                        },
                        children: [
                          {
                            type: "p",
                            props: {
                              style: {
                                fontSize: 72,
                                fontWeight: "bold",
                                fontFamily: "Merriweather",
                                margin: "0 0 31px",
                                width: "100%",
                              },
                              children: config.site.title,
                            },
                          },
                          {
                            type: "p",
                            props: {
                              style: { fontSize: 28, margin: 0, width: "100%" },
                              children: config.site.description,
                            },
                          },
                        ],
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: {
                          display: "flex",
                          justifyContent: "flex-end",
                          width: "100%",
                          marginBottom: "8px",
                          fontSize: 28,
                        },
                        children: {
                          type: "span",
                          props: {
                            style: { overflow: "hidden", fontWeight: "bold" },
                            children: new URL(config.site.url).hostname,
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      embedFont: true,
      fonts: [
        {
          name: "Roboto",
          data: regularRobotoData,
          weight: 400,
          style: "normal",
        },
        {
          name: "Roboto",
          data: boldRobotoData,
          weight: 700,
          style: "normal",
        },
        {
          name: "Merriweather",
          data: regularMerriweatherData,
          weight: 400,
          style: "normal",
        },
        {
          name: "Merriweather",
          data: boldMerriweatherData,
          weight: 700,
          style: "normal",
        },
      ],
    }
  );

  const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();

  return new Response(new Uint8Array(pngBuffer), {
    headers: { "Content-Type": "image/png" },
  });
};
