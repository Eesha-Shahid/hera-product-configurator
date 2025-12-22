import { useEffect } from "react";
import { useService } from "../../lib/hooks/useService";
import { IconRuler } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { clientId } from "../../lib/constants";
import useStore from "../../store/useStore";
import { cn } from "../../lib/utils";
import { Canvas, Customize, CustomizePopUp, ShoppingCartFloating, ShoppingCartDrawer } from "../../components";

export const ProductConfiguration = () => {
  const service = useService();
  const showCustomizePopUp = useStore((state) => state.modals.customize); 
  const setCurrentProductSetId = useStore(
    (state) => state.setCurrentProductSetId,
  );


  const currentProductSetId = useStore((state) => state.currentProductSetId);
  const { data } = useQuery({
    queryKey: ["product_set", { client_id: clientId }],
    queryFn: async () => {
      const [res, err] = await service.productSet.get({ client_id: clientId });
      if (err) {
        throw err;
      }
      return res;
    },
  });
  const toggleShowDimension = useStore((state) => state.toggleShowDimension);
  const showDimension = useStore((state) => state.showDimension);

   useEffect(() => {
      if (!data) {
        return;
      }
      if (currentProductSetId === 0 && data.product_sets?.length) {
        setCurrentProductSetId(data.product_sets?.[0]?.id);
      }
    }, [data, setCurrentProductSetId, currentProductSetId]);

  const renderLayout = (isMobile?: boolean) => {
    return (
      <div className={isMobile ? "lg:hidden h-full overflow-y-auto" : "hidden lg:flex h-full"}>
        {!isMobile && showCustomizePopUp && (
          <div className="w-[440px] shrink-0 z-10 overflow-y-auto">
            <CustomizePopUp />
          </div>
        )}
        <div className={cn(
          "relative", 
          isMobile 
            ? showCustomizePopUp 
              ? "min-h-screen mt-6" : "h-full mt-6" 
            : "flex-1 overflow-hidden"
        )}>
          <button
            className="absolute top-4 left-4 z-30 rounded-md bg-white p-2 shadow-md"
            onClick={toggleShowDimension}
          >
            <div
              className={cn(
                "hover:border-brand/80 rounded-md border-2 border-transparent p-1",
                showDimension && "border-brand",
              )}
            >
              <IconRuler size={32} color="#868686" />
            </div>
          </button>
          <Canvas />
          <Customize />
          <ShoppingCartFloating />
          <ShoppingCartDrawer />
        </div>
        {isMobile && showCustomizePopUp && (
          <div className="border-t border-gray-200 bg-white">
            <CustomizePopUp />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="h-screen w-full overflow-hidden">
      {renderLayout()}
      {renderLayout(true)}
    </div>
  );
}