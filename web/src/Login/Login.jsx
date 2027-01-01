import {useEffect, useRef, useState} from 'react';
import "./Login.css";
import {useNavigate} from 'react-router-dom';
import {api, errorText} from "../api";
import {displayErrorMessage} from "../utils/swal";

function Login() {
    const [name, setName] = useState("");
    const [forename, setForename] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const openSession = (request, message) => request
        .then(res => {
            localStorage.setItem('token', res.data.data.token);
            navigate('/dashboard');
        })
        .catch(error => displayErrorMessage(message, errorText(error)));

    const handleLogin = () => openSession(
        api.post('/user/login', {email, password}), 'Connexion impossible');

    const handleSignUp = () => openSession(
        api.post('/user', {name, forename, email, password}), 'Inscription impossible');

    const loginBtn = useRef();
    const signupBtn = useRef();

    useEffect(() => {
        const handleLoginClick = (e) => {
            let parent = e.target.parentNode.parentNode;
            Array.from(e.target.parentNode.parentNode.classList).find((element) => {
                if (element !== 'slide-up') {
                    parent.classList.add('slide-up');
                } else {
                    signupBtn.current.parentNode.classList.add('slide-up');
                    parent.classList.remove('slide-up');
                }
            });
        };

        const handleSignupClick = (e) => {
            let parent = e.target.parentNode;
            Array.from(e.target.parentNode.classList).find((element) => {
                if (element !== 'slide-up') {
                    parent.classList.add('slide-up');
                } else {
                    loginBtn.current.parentNode.parentNode.classList.add('slide-up');
                    parent.classList.remove('slide-up');
                }
            });
        };

        loginBtn?.current.addEventListener('click', handleLoginClick);
        signupBtn?.current.addEventListener('click', handleSignupClick);

        return () => {
            if (loginBtn.current) {
                loginBtn.current.removeEventListener('click', handleLoginClick);
            }
            if (signupBtn.current) {
                signupBtn.current.removeEventListener('click', handleSignupClick);
            }
        };
    }, []);

    return (
        <div className="loginAll loginPage">
            <div className="form-structor">
                <div className="signup">
                    <h2 ref={signupBtn} className="form-title" id="signup"><span>ou</span>Inscription</h2>
                    <div className="form-holder">
                        <input type="text" placeholder="Prénom" className="input" value={name} onChange={e => setName(e.target.value)}/>
                        <input type="text" placeholder="Nom" className="input" value={forename} onChange={e => setForename(e.target.value)}/>
                        <input type="text" placeholder="Email" className="input" value={email} onChange={e => setEmail(e.target.value)}/>
                        <input type="password" placeholder="Mot de passe (12 caractères min.)" className="input" value={password} onChange={e => setPassword(e.target.value)}/>
                    </div>
                    <button onClick={handleSignUp} className="submit-btn">Créer mon compte</button>
                </div>
                <div className="login slide-up">
                    <div className="center">
                        <h2 ref={loginBtn} className="form-title" id="login"><span>ou</span>Connexion</h2>
                        <div className="form-holder">
                            <input type="email" placeholder="Email" className="input" value={email} onChange={e => setEmail(e.target.value)}/>
                            <input type="password" placeholder="Mot de passe" className="input" value={password} onChange={e => setPassword(e.target.value)} />
                        </div>
                        <button onClick={handleLogin} className="submit-btn">Se connecter</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export { Login };
