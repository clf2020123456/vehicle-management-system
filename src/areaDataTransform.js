import rawData from "china-area-data/data.json";

function buildTree(data) {
  const rootCode = "86";
  function buildNode(code) {
    const childrenObj = data[code];
    if (!childrenObj) return [];
    return Object.entries(childrenObj).map(([childCode, name]) => {
      return {
        label: name,
        value: childCode,
        children: buildNode(childCode),
      };
    });
  }
  return buildNode(rootCode);
}

const divisionTree = buildTree(rawData);

export default divisionTree;
