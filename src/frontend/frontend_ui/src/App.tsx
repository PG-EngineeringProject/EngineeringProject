import {BrowserRouter, Route, Routes} from "react-router-dom";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import HomeComponent from "./components/HomeComponent/HomeComponent.tsx";
import TestComponent from "./components/TestComponent.tsx";

function App() {
    const queryClient = new QueryClient();
    return (
        <>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<HomeComponent/>}/>
                        <Route path="/:markerId" element={<HomeComponent/>}/>
                        <Route path="/test" element={<TestComponent/>}/>
                    </Routes>
                </BrowserRouter>
            </QueryClientProvider>
        </>
    );
}

export default App;
