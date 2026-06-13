type FontLoaderArgs = {
  variable?: string;
  subsets?: string[];
  display?: string;
  preload?: boolean;
};

type FontLoaderResult = {
  variable: string;
  className: string;
  style: { fontFamily: string };
};

function makeFontLoader(name: string) {
  return (args: FontLoaderArgs = {}): FontLoaderResult => ({
    variable: args.variable ?? `--font-${name.toLowerCase()}-loaded`,
    className: `font-${name.toLowerCase()}-stub`,
    style: { fontFamily: name },
  });
}

export const Geist = makeFontLoader("Geist");
export const Inter = makeFontLoader("Inter");
