import "firebase/auth";
import {
    GithubAuthProvider,
    GoogleAuthProvider,
    signInWithEmailAndPassword,
    signInWithPopup,
    createUserWithEmailAndPassword
} from "firebase/auth";
import { useState } from 'react';
import { auth } from '../firebase/firebaseConfig';
import { Button, Input } from 'rsuite';
import "rsuite/dist/rsuite.min.css";
import { Logo } from "../img/Logo";
import "./Login.css";
import { useNavigate } from 'react-router-dom';

function Login() {
    const [email, setEmail] = useState("exemple@example.org");
    const [password, setPassword] = useState("SUPPRIME");
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        signInWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                if (user) {
                    redirectToDashboard(navigate);
                }
            })
            .catch((error) => {
                const errorMessage = error.message;
                setError(errorMessage);
            });
    };

    const handleSignUp = (e) => {
        e.preventDefault();
        createUserWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                if (user) {
                    redirectToDashboard(navigate);
                }
            })
            .catch((error) => {
                const errorMessage = error.message;
                setError(errorMessage);
            });
    };

    return (
        <div className="block">
            <form onSubmit={handleLogin}>
                <div className="logo">
                    <Logo></Logo>
                </div>
                <Input
                    size="md"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e)}
                />
                <Input
                    size="md"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e)}
                />
                <Button type="submit" appearance="default">Connexion</Button>
                <Button onClick={handleSignUp} appearance="primary">Créer un compte</Button>
                <Button onClick={() => signInWithGoogle(navigate)} appearance="primary">Connexion avec Google</Button>
                <Button onClick={() => signInWithGithub(navigate)} appearance="ghost">Connexion avec Github</Button>
                {error && <p className="error-message">{convertErrorMessage(error)}</p>}
            </form>
        </div>
    );
}

function signInWithGoogle(navigate) {
    const provider = new GoogleAuthProvider();

    signInWithPopup(auth, provider)
        .then((result) => {
            const user = result.user;
            if (user) {
                redirectToDashboard(navigate);
            }
        })
        .catch((error) => {
            convertErrorMessage(error);
        });
}

function signInWithGithub(navigate) {
    const provider = new GithubAuthProvider();

    signInWithPopup(auth, provider)
        .then((result) => {
            const user = result.user;
            if (user) {
                redirectToDashboard(navigate);
            }
        })
        .catch((error) => {
            convertErrorMessage(error);
        });
}

function redirectToDashboard(navigate) {
    navigate('/dashboard');
}

function convertErrorMessage(errorMessage) {
    switch (errorMessage) {
        case 'Firebase: Error (auth/user-not-found).':
            return 'Cet utilisateur n\'existe pas';
        case 'Firebase: Error (auth/wrong-password).':
            return 'Email ou mot de passe incorrect';
        case 'Firebase: Error (auth/email-already-in-use).':
            return "L'email est déjà utilisé par un autre compte";
        case 'Firebase: Error (auth/weak-password).':
            return 'Le mot de passe doit avoir au moins 6 caractères';
        default:
            return errorMessage;
    }
}

export { Login };
