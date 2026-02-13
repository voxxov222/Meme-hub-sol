import { WalletContextProvider } from "./contexts/WalletContextProvider";
import { Launcher } from "./components/launcher/Launcher";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <WalletContextProvider>
      <Launcher />
      <Toaster position="top-right" />
    </WalletContextProvider>
  );
}

export default App;
