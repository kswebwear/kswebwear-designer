import coreWebVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  ...coreWebVitals,
  {
    // React Three Fiber drives three.js by mutating objects and refs (controls, canvas cursor,
    // the export bridge), which these React Compiler rules read as errors
    files: ["components/designer/TShirtModel.tsx", "components/designer/TShirtViewer.tsx"],
    rules: { "react-hooks/refs": "off", "react-hooks/immutability": "off" },
  },
];

export default eslintConfig;
