import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import Iconify from "../../designComponents/iconify";
import GlossaryService from "../../services/glossary.service.js";

const emptyEntry = {
  id: "",
  term: "",
  kind: "term",
  definition: "",
  photoAlt: "",
  redirectToId: "",
  targetPath: "",
  enabled: true,
};

function pictureUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const base = import.meta.env.VITE_APP_PICTURE_BASE_URL || "https://equidico.fr/static/image/";
  return `${base}${path}`;
}

function errorMessage(error) {
  return error?.response?.data?.message || error?.response?.data || "Erreur glossaire";
}

const Glossary = () => {
  const [lot, setLot] = useState(null);
  const [form, setForm] = useState({ title: "", metaDescription: "", intro: "", published: false });
  const [entry, setEntry] = useState(emptyEntry);
  const [editingId, setEditingId] = useState("");
  const [targets, setTargets] = useState([]);
  const [targetSearch, setTargetSearch] = useState("");
  const [message, setMessage] = useState("");
  const [cacheRevalidated, setCacheRevalidated] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = () => {
    GlossaryService.getLot().then(
      (response) => {
        const data = response.data;
        setLot(data);
        setForm({
          title: data.title || "",
          metaDescription: data.metaDescription || "",
          intro: data.intro || "",
          published: Boolean(data.published),
        });
        setMessage("");
      },
      (error) => {
        setMessage(errorMessage(error));
      }
    );
  };

  useEffect(() => {
    load();
  }, []);

  const saveLot = () => {
    setLoading(true);
    GlossaryService.updateLot(form).then(
      (response) => {
        setLot(response.data);
        setCacheRevalidated(response.data.cacheRevalidated);
        setMessage("Lot enregistré");
        setLoading(false);
      },
      (error) => {
        setMessage(errorMessage(error));
        setLoading(false);
      }
    );
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEntry({
      id: item.id,
      term: item.term || "",
      kind: item.kind || "term",
      definition: item.definition || "",
      photoAlt: item.photoAlt || "",
      redirectToId: item.redirectToId || "",
      targetPath: item.targetPath || "",
      enabled: Boolean(item.enabled),
    });
  };

  const saveEntry = () => {
    setLoading(true);
    const payload = {
      term: entry.term,
      kind: entry.kind,
      definition: entry.definition,
      photoAlt: entry.photoAlt,
      redirectToId: entry.redirectToId,
      targetPath: entry.targetPath,
      enabled: entry.enabled,
    };
    if (!editingId && entry.id) {
      payload.id = entry.id;
    }
    const request = editingId
      ? GlossaryService.updateEntry(editingId, payload)
      : GlossaryService.createEntry(payload);
    request.then(
      (response) => {
        setCacheRevalidated(response.data.cacheRevalidated);
        setEntry(emptyEntry);
        setEditingId("");
        setMessage("Entrée enregistrée");
        setLoading(false);
        load();
      },
      (error) => {
        setMessage(errorMessage(error));
        setLoading(false);
      }
    );
  };

  const removeEntry = (id) => {
    if (!window.confirm("Supprimer cette entrée ?")) {
      return;
    }
    GlossaryService.deleteEntry(id).then(
      (response) => {
        setCacheRevalidated(response.data.cacheRevalidated);
        setMessage("Entrée supprimée");
        load();
      },
      (error) => {
        setMessage(errorMessage(error));
      }
    );
  };

  const uploadPhoto = (item, file) => {
    if (!file) return;
    GlossaryService.savePhoto(item.id, file, item.photoAlt).then(
      (response) => {
        setCacheRevalidated(response.data.cacheRevalidated);
        setMessage("Photo enregistrée");
        load();
      },
      (error) => {
        setMessage(errorMessage(error));
      }
    );
  };

  const removePhoto = (id) => {
    GlossaryService.deletePhoto(id).then(
      (response) => {
        setCacheRevalidated(response.data.cacheRevalidated);
        setMessage("Photo retirée");
        load();
      },
      (error) => {
        setMessage(errorMessage(error));
      }
    );
  };

  const searchTargets = () => {
    GlossaryService.listTargets("", targetSearch).then(
      (response) => {
        setTargets(response.data || []);
      },
      (error) => {
        setMessage(errorMessage(error));
      }
    );
  };

  const termOptions = (lot?.entries || []).filter((item) => item.kind === "term");

  return (
    <>
      <title>Glossaire</title>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h4">Glossaire</Typography>
        {message ? <Alert severity={message.includes("Erreur") || message.startsWith("GLOSSARY") || message.startsWith("FILE") ? "error" : "info"}>{message}</Alert> : null}
        {cacheRevalidated === true ? <Chip color="success" label="Cache front invalidé" /> : null}
        {cacheRevalidated === false ? <Chip color="warning" label="Cache front non invalidé" /> : null}

        <Stack spacing={2}>
          <TextField label="Titre" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          <TextField
            label="Meta description"
            value={form.metaDescription}
            onChange={(event) => setForm({ ...form, metaDescription: event.target.value })}
          />
          <TextField
            label="Intro"
            multiline
            minRows={2}
            value={form.intro}
            onChange={(event) => setForm({ ...form, intro: event.target.value })}
          />
          <FormControlLabel
            control={
              <Switch
                checked={form.published}
                onChange={(event) => setForm({ ...form, published: event.target.checked })}
              />
            }
            label="Publié"
          />
          <Button variant="contained" onClick={saveLot} disabled={loading}>
            Enregistrer le lot
          </Button>
        </Stack>

        <Typography variant="h5">{editingId ? "Modifier une entrée" : "Nouvelle entrée"}</Typography>
        <Stack spacing={2}>
          {!editingId ? (
            <TextField
              label="Identifiant (optionnel)"
              value={entry.id}
              onChange={(event) => setEntry({ ...entry, id: event.target.value })}
            />
          ) : (
            <TextField label="Identifiant" value={editingId} disabled />
          )}
          <TextField label="Terme" value={entry.term} onChange={(event) => setEntry({ ...entry, term: event.target.value })} />
          <TextField
            select
            label="Type"
            value={entry.kind}
            onChange={(event) => setEntry({ ...entry, kind: event.target.value })}
          >
            <MenuItem value="term">Terme</MenuItem>
            <MenuItem value="redirect">Renvoi</MenuItem>
          </TextField>
          {entry.kind === "term" ? (
            <>
              <TextField
                label="Définition"
                multiline
                minRows={2}
                value={entry.definition}
                onChange={(event) => setEntry({ ...entry, definition: event.target.value })}
              />
              <TextField
                label="Alt photo"
                value={entry.photoAlt}
                onChange={(event) => setEntry({ ...entry, photoAlt: event.target.value })}
              />
              <Stack direction="row" spacing={1}>
                <TextField
                  label="Recherche cible"
                  value={targetSearch}
                  onChange={(event) => setTargetSearch(event.target.value)}
                />
                <Button onClick={searchTargets}>Chercher</Button>
              </Stack>
              <TextField
                select
                label="Cible"
                value={entry.targetPath}
                onChange={(event) => setEntry({ ...entry, targetPath: event.target.value })}
              >
                <MenuItem value="">Aucune</MenuItem>
                {entry.targetPath && !targets.some((option) => option.targetPath === entry.targetPath) ? (
                  <MenuItem value={entry.targetPath}>{entry.targetPath}</MenuItem>
                ) : null}
                {targets.map((option) => (
                  <MenuItem key={option.targetPath} value={option.targetPath}>
                    {option.title} ({option.targetPath})
                  </MenuItem>
                ))}
              </TextField>
            </>
          ) : (
            <TextField
              select
              label="Renvoie vers"
              value={entry.redirectToId}
              onChange={(event) => setEntry({ ...entry, redirectToId: event.target.value })}
            >
              <MenuItem value="">Choisir</MenuItem>
              {termOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.term}
                </MenuItem>
              ))}
            </TextField>
          )}
          <FormControlLabel
            control={
              <Switch
                checked={entry.enabled}
                onChange={(event) => setEntry({ ...entry, enabled: event.target.checked })}
              />
            }
            label="Activée"
          />
          <Stack direction="row" spacing={1}>
            <Button variant="contained" onClick={saveEntry} disabled={loading}>
              {editingId ? "Mettre à jour" : "Créer"}
            </Button>
            {editingId ? (
              <Button
                onClick={() => {
                  setEditingId("");
                  setEntry(emptyEntry);
                }}
              >
                Annuler
              </Button>
            ) : null}
          </Stack>
        </Stack>

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Terme</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Active</TableCell>
              <TableCell>Photo</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(lot?.entries || []).map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.term}</TableCell>
                <TableCell>{item.kind === "redirect" ? "Renvoi" : "Terme"}</TableCell>
                <TableCell>{item.enabled ? "Oui" : "Non"}</TableCell>
                <TableCell>
                  {item.kind === "term" ? (
                    <Stack direction="row" spacing={1} alignItems="center">
                      {item.photo ? (
                        <img src={pictureUrl(item.photo)} alt={item.photoAlt || item.term} width={40} height={40} />
                      ) : (
                        "Logo"
                      )}
                      <Button component="label" size="small">
                        Photo
                        <input
                          hidden
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/heif,image/avif"
                          aria-label={`Photo de ${item.term}`}
                          onChange={(event) => uploadPhoto(item, event.target.files?.[0])}
                        />
                      </Button>
                      {item.photo ? (
                        <Button size="small" onClick={() => removePhoto(item.id)}>
                          Retirer
                        </Button>
                      ) : null}
                    </Stack>
                  ) : (
                    item.redirectToId
                  )}
                </TableCell>
                <TableCell>
                  <IconButton aria-label={`Modifier ${item.term}`} onClick={() => startEdit(item)}>
                    <Iconify icon="eva:edit-fill" />
                  </IconButton>
                  <IconButton aria-label={`Supprimer ${item.term}`} color="error" onClick={() => removeEntry(item.id)}>
                    <Iconify icon="eva:trash-2-outline" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Stack>
    </>
  );
};

export default Glossary;
