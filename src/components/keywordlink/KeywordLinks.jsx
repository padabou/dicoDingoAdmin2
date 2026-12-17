import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import Scrollbar from "../../designComponents/scrollbar";
import { ArrayListHead, ArrayListToolbar } from "../../sections/array/index.jsx";
import Iconify from "../../designComponents/iconify";
import KeywordLinkService from "../../services/keyword-link.service.js";

const TABLE_HEAD = [
  { id: "keyword", label: "Keyword", alignRight: false },
  { id: "url", label: "URL", alignRight: false },
  { id: "enabled", label: "Actif", alignRight: false },
  { id: "nofollow", label: "Nofollow", alignRight: false },
  { id: "" },
];

const emptyForm = { id: null, keyword: "", url: "", enabled: true, nofollow: false };

const KeywordLinks = () => {
  const [list, setList] = useState([]);
  const [filterName, setFilterName] = useState("");
  const [enabledFilter, setEnabledFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("keyword");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importForce, setImportForce] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [lastToggle, setLastToggle] = useState(null);

  const fetchList = useCallback(() => {
    const enabledParam =
      enabledFilter === "all" ? undefined : enabledFilter === "true";
    KeywordLinkService.getAll(enabledParam, filterName || undefined).then(
      (response) => {
        setList(response.data || []);
      },
      (error) => {
        console.error(error);
        setList([]);
        setSnackbarMessage("Erreur chargement des liens");
        setSnackbarOpen(true);
      }
    );
  }, [enabledFilter, filterName]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const sorted = useMemo(() => {
    const copy = [...list];
    copy.sort((a, b) => {
      const av = (a[orderBy] ?? "").toString().toLowerCase();
      const bv = (b[orderBy] ?? "").toString().toLowerCase();
      if (bv < av) return order === "asc" ? 1 : -1;
      if (bv > av) return order === "asc" ? -1 : 1;
      return 0;
    });
    return copy;
  }, [list, order, orderBy]);

  const handleRequestSort = (_event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const openCreate = () => {
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setForm({
      id: row.id,
      keyword: row.keyword || "",
      url: row.url || "",
      enabled: row.enabled !== false,
      nofollow: row.nofollow === true,
    });
    setFormOpen(true);
  };

  const saveForm = () => {
    const payload = {
      keyword: form.keyword.trim(),
      url: form.url.trim(),
      enabled: form.enabled,
      nofollow: form.nofollow,
    };
    const req = form.id
      ? KeywordLinkService.update(form.id, payload)
      : KeywordLinkService.create(payload);
    req.then(
      () => {
        setFormOpen(false);
        setSnackbarMessage(form.id ? "Lien mis à jour" : "Lien créé");
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setSnackbarMessage("Échec enregistrement");
        setSnackbarOpen(true);
      }
    );
  };

  const handleToggle = (row) => {
    const previous = row.enabled !== false;
    const next = !previous;
    setLastToggle({ id: row.id, previousValue: previous, keyword: row.keyword });
    KeywordLinkService.patchEnabled(row.id, next).then(
      () => {
        setSnackbarMessage(
          `${row.keyword}: ${next ? "activé" : "désactivé"}`
        );
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setLastToggle(null);
        setSnackbarMessage("Échec toggle");
        setSnackbarOpen(true);
      }
    );
  };

  const handleUndoToggle = () => {
    if (!lastToggle) {
      return;
    }
    const last = lastToggle;
    KeywordLinkService.patchEnabled(last.id, last.previousValue).then(
      () => {
        setLastToggle(null);
        setSnackbarMessage(`${last.keyword}: restauré`);
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setSnackbarMessage("Échec annulation");
        setSnackbarOpen(true);
      }
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) {
      return;
    }
    KeywordLinkService.remove(deleteTarget.id).then(
      () => {
        setDeleteOpen(false);
        setDeleteTarget(null);
        setSnackbarMessage("Lien supprimé");
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setSnackbarMessage("Échec suppression");
        setSnackbarOpen(true);
      }
    );
  };

  const runImport = () => {
    let items;
    try {
      items = JSON.parse(importText);
      if (!Array.isArray(items)) {
        throw new Error("JSON must be an array");
      }
      items = items.map((item) => ({
        keyword: item.keyword,
        url: item.url || item.link,
        enabled: item.enabled !== false,
      }));
    } catch {
      setSnackbarMessage("JSON invalide (tableau attendu)");
      setSnackbarOpen(true);
      return;
    }
    KeywordLinkService.importItems(items, importForce).then(
      (response) => {
        const r = response.data || {};
        setImportOpen(false);
        setImportText("");
        setSnackbarMessage(
          `Import: +${r.created || 0} / ~${r.updated || 0} / skip ${r.skipped || 0}`
        );
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setSnackbarMessage("Échec import");
        setSnackbarOpen(true);
      }
    );
  };

  const runSeed = () => {
    if (!window.confirm("Importer le seed classpath (upsert, conserve enabled=false) ?")) {
      return;
    }
    KeywordLinkService.seed().then(
      (response) => {
        const r = response.data || {};
        setSnackbarMessage(
          `Seed: +${r.created || 0} / ~${r.updated || 0} / skip ${r.skipped || 0}`
        );
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setSnackbarMessage("Échec seed");
        setSnackbarOpen(true);
      }
    );
  };

  const runEncyclopediaCleanup = () => {
    if (
      !window.confirm(
        "Appliquer le cleanup encyclopédique ? Active race/robe du JSON keep, désactive les archived."
      )
    ) {
      return;
    }
    KeywordLinkService.applyEncyclopediaCleanup().then(
      (response) => {
        const r = response.data || {};
        setSnackbarMessage(
          `Cleanup: +${r.created || 0} / ~${r.updated || 0} / skip ${r.skipped || 0}`
        );
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setSnackbarMessage("Échec cleanup encyclopédique");
        setSnackbarOpen(true);
      }
    );
  };

  const runPurgeDisabled = () => {
    if (
      !window.confirm(
        "Supprimer définitivement tous les keywords désactivés ? Irréversible (l’archive JSON reste disponible)."
      )
    ) {
      return;
    }
    KeywordLinkService.purgeDisabled().then(
      (response) => {
        const r = response.data || {};
        setSnackbarMessage(`Purge: ${r.deleted || 0} désactivé(s) supprimé(s)`);
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setSnackbarMessage("Échec purge des désactivés");
        setSnackbarOpen(true);
      }
    );
  };

  const handleNofollowToggle = (row) => {
    const next = row.nofollow !== true;
    KeywordLinkService.patchNofollow(row.id, next).then(
      () => {
        setSnackbarMessage(`${row.keyword}: nofollow ${next ? "ON" : "OFF"}`);
        setSnackbarOpen(true);
        fetchList();
      },
      (error) => {
        console.error(error);
        setSnackbarMessage("Échec toggle nofollow");
        setSnackbarOpen(true);
      }
    );
  };

  const snackbarAction = (
    <>
      {lastToggle && (
        <Button color="secondary" size="small" onClick={handleUndoToggle}>
          Annuler
        </Button>
      )}
      <IconButton
        size="small"
        aria-label="close"
        color="inherit"
        onClick={() => setSnackbarOpen(false)}
      >
        <Iconify icon="fluent-color:dismiss-circle-20" />
      </IconButton>
    </>
  );

  return (
    <>
      <title>Liens keywords</title>
      <Container>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          sx={{ alignItems: "center", justifyContent: "space-between" }}
          mb={3}
          gap={2}
        >
          <Typography variant="h4" gutterBottom>
            Liens keywords
          </Typography>
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button variant="outlined" color="warning" onClick={runEncyclopediaCleanup}>
              Cleanup encyclopédie
            </Button>
            <Button variant="outlined" color="error" onClick={runPurgeDisabled}>
              Purger désactivés
            </Button>
            <Button variant="outlined" onClick={runSeed}>
              Seed JSON
            </Button>
            <Button variant="outlined" onClick={() => setImportOpen(true)}>
              Import JSON
            </Button>
            <Button variant="contained" onClick={openCreate}>
              Ajouter
            </Button>
          </Stack>
        </Stack>

        <Stack direction="row" gap={2} mb={2} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel id="enabled-filter-label">Statut</InputLabel>
            <Select
              labelId="enabled-filter-label"
              label="Statut"
              value={enabledFilter}
              onChange={(e) => {
                setEnabledFilter(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="all">Tous</MenuItem>
              <MenuItem value="true">Actifs</MenuItem>
              <MenuItem value="false">Inactifs</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        <Card>
          <ArrayListToolbar
            numSelected={0}
            filterName={filterName}
            onFilterName={(e) => {
              setFilterName(e.target.value);
              setPage(0);
            }}
            count={sorted.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
          <Scrollbar>
            <TableContainer sx={{ minWidth: 800 }}>
              <Table>
                <ArrayListHead
                  order={order}
                  orderBy={orderBy}
                  headLabel={TABLE_HEAD}
                  rowCount={sorted.length}
                  numSelected={0}
                  onRequestSort={handleRequestSort}
                />
                <TableBody>
                  {sorted
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((row) => (
                      <TableRow hover key={row.id} tabIndex={-1}>
                        <TableCell padding="checkbox" />
                        <TableCell>{row.keyword}</TableCell>
                        <TableCell
                          sx={{
                            maxWidth: 420,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={row.url}
                        >
                          {row.url}
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={row.enabled !== false}
                            onChange={() => handleToggle(row)}
                            inputProps={{ "aria-label": `Activer ${row.keyword}` }}
                          />
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={row.nofollow === true}
                            onChange={() => handleNofollowToggle(row)}
                            inputProps={{ "aria-label": `Nofollow ${row.keyword}` }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton onClick={() => openEdit(row)} aria-label="edit">
                            <Iconify icon="eva:edit-fill" />
                          </IconButton>
                          <IconButton
                            onClick={() => {
                              setDeleteTarget(row);
                              setDeleteOpen(true);
                            }}
                            aria-label="delete"
                            color="error"
                          >
                            <Iconify icon="eva:trash-2-outline" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  {sorted.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography variant="body2" sx={{ py: 3 }}>
                          Aucun couple keyword / lien
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Scrollbar>
          <TablePagination
            component="div"
            count={sorted.length}
            page={page}
            onPageChange={(_e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[25, 50, 100]}
          />
        </Card>
      </Container>

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{form.id ? "Modifier le lien" : "Nouveau lien"}</DialogTitle>
        <DialogContent>
          <Stack gap={2} mt={1}>
            <TextField
              label="Keyword"
              value={form.keyword}
              onChange={(e) => setForm({ ...form, keyword: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="URL"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              fullWidth
              required
            />
            <Stack direction="row" alignItems="center" gap={1}>
              <Switch
                checked={form.enabled}
                onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
              />
              <Typography>Actif</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" gap={1}>
              <Switch
                checked={form.nofollow}
                onChange={(e) => setForm({ ...form, nofollow: e.target.checked })}
              />
              <Typography>Nofollow (recommandé pour liens externes)</Typography>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)}>Annuler</Button>
          <Button
            variant="contained"
            onClick={saveForm}
            disabled={!form.keyword.trim() || !form.url.trim()}
          >
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Supprimer</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Supprimer le couple « {deleteTarget?.keyword} » ?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} autoFocus>
            Annuler
          </Button>
          <Button color="error" variant="contained" onClick={confirmDelete}>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={importOpen} onClose={() => setImportOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Import JSON</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Colle un tableau JSON `[{`{ "keyword", "link"|"url" }`}]`. Sans force, les
            couples déjà désactivés restent inactifs.
          </DialogContentText>
          <TextField
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            multiline
            minRows={10}
            fullWidth
            placeholder='[{"keyword":"Abaga","link":"https://equidico.fr/article/race/abaga"}]'
          />
          <Stack direction="row" alignItems="center" gap={1} mt={2}>
            <Switch
              checked={importForce}
              onChange={(e) => setImportForce(e.target.checked)}
            />
            <Typography>Force (réactive aussi les désactivés)</Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={runImport} disabled={!importText.trim()}>
            Importer
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={8000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
        action={snackbarAction}
      />
    </>
  );
};

export default KeywordLinks;
