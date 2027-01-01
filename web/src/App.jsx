import {BrowserRouter, Navigate, Outlet, Route, Routes} from "react-router-dom";
import {Login} from "./Login/Login";
import {Dashboard} from "./Dashboard/Dashboard";
import {Account} from "./Account/Account";
import {Admin} from "./Admin/Admin";

// Confort d'affichage seulement : c'est l'API qui contrôle les droits.
const Private = () => localStorage.getItem('token') ? <Outlet/> : <Navigate to="/" replace/>;

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login/>}/>
                <Route element={<Private/>}>
                    <Route path="/dashboard" element={<Dashboard/>}/>
                    <Route path="/account" element={<Account/>}/>
                    <Route path="/admin" element={<Admin/>}/>
                </Route>
                <Route path="*" element={<Navigate to="/" replace/>}/>
            </Routes>
        </BrowserRouter>
    );
}
export default App;
