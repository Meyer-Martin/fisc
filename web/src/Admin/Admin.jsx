import {useCallback, useEffect, useState} from "react";
import {Button, Table, Tag} from 'rsuite';
import {api, errorText} from "../api";
import {Navbar} from "../Navbar/Navbar";
import {confirmAction, displayErrorMessage, displaySuccessMessage} from "../utils/swal";
import "../Dashboard/Dashboard.css";

const {Column, HeaderCell, Cell} = Table;

function Admin() {
    const [users, setUsers] = useState([]);

    const refresh = useCallback(() => api.get('/user')
        .then(res => setUsers(res.data.data.users))
        .catch(error => displayErrorMessage('Impossible de lire les comptes', errorText(error))), []);

    useEffect(() => { refresh(); }, [refresh]);

    const apply = (request, message) => request
        .then(() => {
            displaySuccessMessage(message);
            return refresh();
        })
        .catch(error => displayErrorMessage('Le compte n\'a pas été modifié', errorText(error)));

    const update = (user, changes) =>
        apply(api.put(`/user/${user.id}`, changes), `Compte de ${user.name} ${user.forename} mis à jour`);

    async function remove(user) {
        if (await confirmAction(`Supprimer le compte de ${user.name} ${user.forename} ?`)) {
            apply(api.delete(`/user/${user.id}`), 'Compte supprimé');
        }
    }

    return (
        <div>
            <Navbar/>
            <main className="dashboard">
                <div className="dashboard-header"><h1>Comptes</h1></div>
                <Table data={users} autoHeight bordered cellBordered rowHeight={52}>
                    <Column width={150}>
                        <HeaderCell>Nom</HeaderCell><Cell>{row => `${row.name} ${row.forename}`}</Cell>
                    </Column>
                    <Column flexGrow={1} minWidth={200}>
                        <HeaderCell>E-mail</HeaderCell><Cell dataKey="email"/>
                    </Column>
                    <Column width={130}>
                        <HeaderCell>Rôle</HeaderCell>
                        <Cell>{row => row.isadmin ? 'Administrateur' : 'Utilisateur'}</Cell>
                    </Column>
                    <Column width={110}>
                        <HeaderCell>Compte</HeaderCell>
                        <Cell>{row => <Tag color={row.status ? 'green' : 'red'}>{row.status ? 'Actif' : 'Désactivé'}</Tag>}</Cell>
                    </Column>
                    <Column width={390}>
                        <HeaderCell>Actions</HeaderCell>
                        <Cell style={{padding: 8}}>{row => (
                            <>
                                <Button appearance="link" onClick={() => update(row, {isadmin: !row.isadmin})}>
                                    {row.isadmin ? 'Retirer les droits' : 'Donner les droits'}
                                </Button>
                                <Button appearance="link" onClick={() => update(row, {status: !row.status})}>
                                    {row.status ? 'Désactiver' : 'Activer'}
                                </Button>
                                <Button appearance="link" color="red" onClick={() => remove(row)}>Supprimer</Button>
                            </>
                        )}</Cell>
                    </Column>
                </Table>
            </main>
        </div>
    );
}
export {Admin};
