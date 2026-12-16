import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  ...nextVitals,
  {
    ignores: [".next/**", ".next-build/**", "out/**", ".wrangler/**", "node_modules/**"],
  },
];

export default eslintConfig;
