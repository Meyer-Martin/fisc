import React, {useEffect, useState} from "react";
import {Navbar} from "../Navbar/Navbar";
import "./Account.css"
import {Button, Input} from 'rsuite';
import {api, errorText} from "../api";
import {displayErrorMessage, displaySuccessMessage} from "../utils/swal";

function Account() {
    const [id, setId] = useState();
    const [name, setName] = useState("");
    const [forename, setForename] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        api.get('/user/me')
            .then(res => show(res.data.data.user))
            .catch(error => displayErrorMessage('Impossible de lire votre compte', errorText(error)));
    }, []);

    function show(user) {
        setId(user.id);
        setName(user.name);
        setForename(user.forename);
        setEmail(user.email);
        setPassword("");
    }

    function updateUser() {
        // Le mot de passe n'est envoyé que s'il change.
        api.put(`/user/${id}`, {name, forename, email, ...(password && {password})})
            .then(res => {
                show(res.data.data.user);
                setShowForm(false);
                displaySuccessMessage('Votre compte a bien été mis à jour');
            })
            .catch(error => displayErrorMessage('Le compte n\'a pas été mis à jour', errorText(error)));
    }

    return (
        <div>
            <Navbar/>
            <div className="account-page">

                {id !== undefined && (
                    <>
                        <div className="user-info">
                            <div className="displayName"> Nom : { name } { forename }</div>
                            <div className="userData">Email: {email}</div>
                        </div>
                        <div className="user-actions">
                            <button onClick={() => setShowForm(!showForm)}>Modifier</button>
                        </div>
                        {showForm && (
                            <form className="update-form" onSubmit={e => e.preventDefault()}>
                                <div className="form-group">
                                    <label>Prénom :</label>
                                    <Input type="text" value={name}
                                           onChange={(e) => setName(e)}/>
                                </div>
                                <div className="form-group">
                                    <label>Nom de famille :</label>
                                    <Input type="text" value={forename}
                                           onChange={(e) => setForename(e)}/>
                                </div>
                                <div className="form-group">
                                    <label>Email:</label>
                                    <Input type="email" value={email} onChange={(e) => setEmail(e)}/>
                                </div>
                                <div className="form-group">
                                    <label>Nouveau mot de passe (facultatif) :</label>
                                    <Input type="password" value={password}
                                           onChange={(e) => setPassword(e)}/>
                                </div>
                                <Button type="button" onClick={updateUser}>Enregistrer les modifications</Button>
                            </form>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
export {Account};