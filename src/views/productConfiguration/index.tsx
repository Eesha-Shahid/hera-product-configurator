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
    const showPopup = showCustomizePopUp;

    if (isMobile) {
      return (
        <div className="lg:hidden flex flex-col h-full w-full">
          {/* Canvas Top */}
          <div
            className={cn(
              "relative w-full flex flex-col",
              showPopup ? "flex-[1] min-h-[100dvh]" : "flex-1 min-h-0"
            )}
          >
            {/* 1. Dimension button (top-left) */}
            <div className="absolute top-4 left-4 z-30">
              <button
                className="fixed top-4 left-4 rounded-md bg-white p-2 shadow-md"
                onClick={toggleShowDimension}
              >
                <div
                  className={cn(
                    "hover:border-brand/80 rounded-md border-2 border-transparent p-1",
                    showDimension && "border-brand"
                  )}
                >
                  <IconRuler size={32} color="#868686" />
                </div>
              </button>
            </div>

            {/* 2. Customize button (bottom-left) */}
            <div
              className="absolute bottom-4 left-4"
            >
              <Customize />
            </div>

            {/* Canvas */}
            <div className="flex-1 w-full min-h-0">
              <Canvas />
            </div>

            {/* 3. Shopping Cart Floating (top-right) */}
            <div className="absolute top-4 right-4">
              <ShoppingCartFloating />
            </div>
          </div>

          {/* Popup Bottom */}
          {showPopup && (
            <div className="flex-[2] bg-white overflow-y-auto border-t border-gray-200 min-h-0">
              <CustomizePopUp />
            </div>
          )}
        </div>
      );
    }

    // DESKTOP LAYOUT
    return (
      <div className="hidden lg:flex flex-row h-full w-full">
        {showPopup && (
          <div className="shrink-0 bg-white overflow-y-auto" style={{ width: 440 }}>
            <CustomizePopUp />
          </div>
        )}

        <div className="relative flex-1 flex flex-col overflow-hidden">
          <button
            className="absolute top-4 left-4 z-30 rounded-md bg-white p-2 shadow-md"
            onClick={toggleShowDimension}
          >
            <div
              className={cn(
                "hover:border-brand/80 rounded-md border-2 border-transparent p-1",
                showDimension && "border-brand"
              )}
            >
              <IconRuler size={32} color="#868686" />
            </div>
          </button>
          <Customize />
          <ShoppingCartFloating />
          <div className="flex-1 w-full min-h-0">
            <Canvas />
          </div>
        </div>
        <ShoppingCartDrawer />
      </div>
    );
  };

  return (
    <div className="h-screen w-full overflow-hidden">
      {renderLayout()}
      {renderLayout(true)}
    </div>
  );
}