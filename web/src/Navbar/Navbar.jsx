import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {Button} from 'rsuite';
import {api} from "../api";
import {Logo} from '../img/Logo';
import './Navbar.css';

function Navbar() {
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        api.get('/user/me').then(res => setIsAdmin(Boolean(res.data.data.user.isadmin))).catch(() => {});
    }, []);

    return (
        <nav className="navbar">
            <Link to="/dashboard" aria-label="Tableau de bord"><Logo/></Link>
            <div className="links">
                {isAdmin && <Button as={Link} to="/admin">Administration</Button>}
                <Button as={Link} to="/account" className="my-account">Mon compte</Button>
                <Button as={Link} to="/" className="disconnect" onClick={() => localStorage.clear()}>
                    Déconnexion
                </Button>
            </div>
        </nav>
    );
}

export {Navbar}
