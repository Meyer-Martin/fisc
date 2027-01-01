import {useCallback, useEffect, useState} from "react";
import {Button, Form, Modal, Table, Tag} from 'rsuite';
import {api, errorText} from "../api";
import {Navbar} from "../Navbar/Navbar";
import {confirmAction, displayErrorMessage, displaySuccessMessage} from "../utils/swal";
import "./Dashboard.css";

const {Column, HeaderCell, Cell} = Table;
const STATES = {
    creating: {label: 'Création en cours', color: 'blue'},
    ready: {label: 'Prêt', color: 'green'},
    deleting: {label: 'Suppression en cours', color: 'orange'},
    error: {label: 'Erreur', color: 'red'}
};
const isPending = server => ['creating', 'deleting'].includes(server.state);
const EMPTY = {serverName: '', serverSize: '20'};

function Dashboard() {
    const [servers, setServers] = useState([]);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState(EMPTY);
    const [sending, setSending] = useState(false);

    const refresh = useCallback(() => api.get('/server')
        .then(res => setServers(res.data.data.servers))
        .catch(error => displayErrorMessage('Impossible de lire la liste des serveurs', errorText(error))), []);

    useEffect(() => { refresh(); }, [refresh]);

    // Terraform travaille en arrière-plan : on relit la liste tant qu'une opération est en cours.
    useEffect(() => {
        if (!servers.some(isPending)) return;
        const timer = setTimeout(refresh, 2000);
        return () => clearTimeout(timer);
    }, [servers, refresh]);

    function createServer() {
        setSending(true);
        api.post('/server', {serverName: form.serverName, serverSize: Number(form.serverSize)})
            .then(() => {
                setOpen(false);
                setForm(EMPTY);
                return refresh();
            })
            .catch(error => displayErrorMessage('Le serveur n\'a pas été créé', errorText(error)))
            .finally(() => setSending(false));
    }

    async function deleteServer(server) {
        if (!await confirmAction(`Supprimer ${server.serverName} ?`, 'Toutes ses données seront perdues.')) return;
        api.delete(`/server/${server.id}`)
            .then(() => {
                displaySuccessMessage('Suppression lancée');
                return refresh();
            })
            .catch(error => displayErrorMessage('Le serveur n\'a pas été supprimé', errorText(error)));
    }

    return (
        <div>
            <Navbar/>
            <main className="dashboard">
                <div className="dashboard-header">
                    <h1>Mes serveurs</h1>
                    <Button appearance="primary" onClick={() => setOpen(true)}>Créer un serveur</Button>
                </div>
                <Table data={servers} autoHeight bordered cellBordered rowHeight={52}
                       locale={{emptyMessage: 'Aucun serveur pour le moment'}}>
                    <Column flexGrow={2} minWidth={160}>
                        <HeaderCell>Nom</HeaderCell><Cell dataKey="serverName"/>
                    </Column>
                    <Column width={110}>
                        <HeaderCell>Disque</HeaderCell><Cell>{row => `${row.serverSize} Go`}</Cell>
                    </Column>
                    <Column width={180}>
                        <HeaderCell>État</HeaderCell>
                        <Cell>{row => <Tag color={STATES[row.state].color}>{STATES[row.state].label}</Tag>}</Cell>
                    </Column>
                    <Column flexGrow={1} minWidth={150}>
                        <HeaderCell>Adresse IP</HeaderCell><Cell>{row => row.serverIP ?? '-'}</Cell>
                    </Column>
                    <Column width={140}>
                        <HeaderCell>Action</HeaderCell>
                        <Cell style={{padding: 8}}>{row => (
                            <Button appearance="link" color="red" disabled={isPending(row)}
                                    onClick={() => deleteServer(row)}>Supprimer</Button>
                        )}</Cell>
                    </Column>
                </Table>
            </main>

            <Modal open={open} onClose={() => setOpen(false)} size="xs">
                <Form fluid formValue={form} onChange={setForm} onSubmit={createServer}>
                    <Modal.Header><Modal.Title>Créer un serveur</Modal.Title></Modal.Header>
                    <Modal.Body>
                        <Form.Group controlId="serverName">
                            <Form.ControlLabel>Nom du serveur</Form.ControlLabel>
                            <Form.Control name="serverName" autoComplete="off" placeholder="nextcloud-compta"/>
                            <Form.HelpText>3 à 40 caractères : minuscules, chiffres et tirets</Form.HelpText>
                        </Form.Group>
                        <Form.Group controlId="serverSize">
                            <Form.ControlLabel>Stockage (en Go)</Form.ControlLabel>
                            <Form.Control name="serverSize" type="number" min={20} max={500}/>
                            <Form.HelpText>Entre 20 et 500 Go</Form.HelpText>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)} appearance="subtle">Annuler</Button>
                        <Button type="submit" appearance="primary" loading={sending}>Créer</Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </div>
    );
}
export {Dashboard};
