import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "ARTEX-ZERO",
  version: packageJson.version,
  copyright: `© ${currentYear}, ARTEX-ZERO.`,
  meta: {
    title: "ARTEX-ZERO: Autonomous Penetration Testing Console",
    description: "LLM Driver-Based Autonomous Penetration Testing System Console",
  },
};
