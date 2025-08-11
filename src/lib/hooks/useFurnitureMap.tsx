import useStore, { FurnitureType } from "../../store/useStore";

export const useFurnitureMap = (productSetId: number) => {
  const configs = useStore((state) => state.config);
  const config = configs[productSetId];

  if (!config) return {};

  const { furnitureMap, choiceMap } = config;

  if (choiceMap?.breadth?.value === 40) {
    const { [FurnitureType.Handle]: _, ...filteredMap } = furnitureMap;
    return filteredMap;
  }

  return furnitureMap;
};
