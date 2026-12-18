import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import Iconify from "../../designComponents/iconify";
import { RichTextArea } from "../../designComponents/rich-text-area/index.js";
import HubService from "../../services/hub.service.js";
import TypeService from "../../services/type.service.js";

const emptyHub = {
  slug: "",
  title: "",
  h1Title: "",
  titleBreadcrumb: "",
  intro: "",
  metaTitle: "",
  metaDescription: "",
  picture: "",
  pictureAlt: "",
  enabled: false,
  sitemapEnable: false,
};

function resolvePicture(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const base = import.meta.env.VITE_APP_PICTURE_BASE_URL || "https://equidico.fr/static/image/";
  return `${base}${path}`;
}

function errorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data ||
    error?.message ||
    "Erreur inattendue"
  );
}

const Hub = () => {
  const { id } = useParams();
  const isCreate = !id;
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyHub);
  const [items, setItems] = useState([]);
  const [types, setTypes] = useState([]);
  const [pickerType, setPickerType] = useState("BLOG");
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerOptions, setPickerOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [saveOk, setSaveOk] = useState(null);
  const [cacheRevalidated, setCacheRevalidated] = useState(null);

  useEffect(() => {
    TypeService.getAll().then(
      (response) => {
        setTypes(Array.isArray(response.data) ? response.data : []);
      },
      () => setTypes([])
    );
  }, []);

  useEffect(() => {
    if (isCreate) {
      return;
    }
    HubService.getById(id).then(
      (response) => {
        const data = response.data || {};
        setForm({
          slug: data.slug || "",
          title: data.title || "",
          h1Title: data.h1Title || "",
          titleBreadcrumb: data.titleBreadcrumb || "",
          intro: data.intro || "",
          metaTitle: data.metaTitle || "",
          metaDescription: data.metaDescription || "",
          picture: data.picture || "",
          pictureAlt: data.pictureAlt || "",
          enabled: data.enabled === true,
          sitemapEnable: data.sitemapEnable === true,
        });
        setItems(Array.isArray(data.items) ? data.items : []);
        setMessage("");
      },
      (error) => {
        setMessage(`Erreur chargement du hub : ${errorMessage(error)}`);
        setSaveOk(false);
      }
    );
  }, [id, isCreate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      HubService.listArticles(pickerType, pickerSearch.trim() || undefined).then(
        (response) => {
          setPickerOptions(Array.isArray(response.data) ? response.data : []);
        },
        () => setPickerOptions([])
      );
    }, 250);
    return () => clearTimeout(timer);
  }, [pickerType, pickerSearch]);

  const selectedIds = useMemo(
    () => new Set(items.map((item) => item.articleId).filter(Boolean)),
    [items]
  );

  const publicUrl = form.slug
    ? `${(import.meta.env.VITE_APP_FRONT_URL || "https://equidico.fr").replace(/\/$/, "")}/${form.slug}`
    : "";

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addArticle = (option) => {
    if (!option?.id || selectedIds.has(option.id)) {
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        articleId: option.id,
        slug: option.slug,
        type: option.type,
        title: option.title,
        enabled: option.enabled,
        missing: false,
        stepLabel: "",
        order: prev.length,
      },
    ]);
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const moveItem = (index, direction) => {
    setItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) {
        return prev;
      }
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const setStepLabel = (index, value) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, stepLabel: value } : item))
    );
  };

  const save = () => {
    setLoading(true);
    setMessage("");
    setSaveOk(null);
    const payload = {
      slug: form.slug.trim(),
      title: form.title.trim(),
      h1Title: form.h1Title.trim(),
      titleBreadcrumb: form.titleBreadcrumb.trim(),
      intro: form.intro,
      metaTitle: form.metaTitle.trim(),
      metaDescription: form.metaDescription.trim(),
      picture: form.picture.trim(),
      pictureAlt: form.pictureAlt.trim(),
      enabled: form.enabled,
      sitemapEnable: form.sitemapEnable,
      items: items.map((item, index) => ({
        articleId: item.articleId,
        order: index,
        stepLabel: (item.stepLabel || "").trim() || null,
      })),
    };

    const request = isCreate ? HubService.create(payload) : HubService.update(id, payload);
    request.then(
      (response) => {
        setLoading(false);
        setSaveOk(true);
        setCacheRevalidated(response.data?.cacheRevalidated === true);
        setMessage(isCreate ? "Hub créé" : "Hub mis à jour");
        if (isCreate && response.data?.id) {
          navigate(`/hub/${response.data.id}`);
          return;
        }
        if (Array.isArray(response.data?.items)) {
          setItems(response.data.items);
        }
      },
      (error) => {
        setLoading(false);
        setSaveOk(false);
        setMessage(`Sauvegarde impossible : ${errorMessage(error)}`);
      }
    );
  };

  return (
    <>
      <title>{isCreate ? "Créer un hub" : `Hub ${form.title || ""}`}</title>
      <Stack spacing={2} sx={{ p: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
          <Typography variant="h4" sx={{ flex: 1 }}>
            {isCreate ? "Nouveau hub" : form.title || "Hub"}
          </Typography>
          <Button variant="outlined" onClick={() => navigate("/hubs")}>
            Retour
          </Button>
          <Button variant="contained" onClick={save} disabled={loading}>
            {loading ? "Sauvegarde..." : "Enregistrer"}
          </Button>
        </Stack>

        {message ? (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="center">
            <Alert severity={saveOk === false ? "error" : saveOk === true ? "success" : "info"} sx={{ flex: 1 }}>
              {message}
            </Alert>
            {saveOk === true ? (
              <Chip
                size="small"
                color={cacheRevalidated ? "success" : "warning"}
                label={cacheRevalidated ? "Cache invalidé" : "Cache : échec (page peut être stale)"}
              />
            ) : null}
            {saveOk === true && publicUrl && form.enabled ? (
              <Button component="a" href={publicUrl} target="_blank" rel="noreferrer" variant="outlined" size="small">
                Voir live
              </Button>
            ) : null}
          </Stack>
        ) : null}

        <Stack spacing={2}>
          <TextField label="Slug" value={form.slug} onChange={(e) => setField("slug", e.target.value)} fullWidth />
          <TextField label="Titre" value={form.title} onChange={(e) => setField("title", e.target.value)} fullWidth />
          <TextField label="Titre H1" value={form.h1Title} onChange={(e) => setField("h1Title", e.target.value)} fullWidth />
          <TextField
            label="Titre breadcrumb"
            value={form.titleBreadcrumb}
            onChange={(e) => setField("titleBreadcrumb", e.target.value)}
            fullWidth
          />
          <TextField
            label="Meta title"
            value={form.metaTitle}
            onChange={(e) => setField("metaTitle", e.target.value)}
            fullWidth
          />
          <TextField
            label="Meta description"
            value={form.metaDescription}
            onChange={(e) => setField("metaDescription", e.target.value)}
            fullWidth
            multiline
            minRows={3}
          />
          <div>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Intro
            </Typography>
            <RichTextArea content={form.intro} name="intro" onChange={(value) => setField("intro", value)} />
          </div>
          <TextField
            label="Image (URL)"
            value={form.picture}
            onChange={(e) => setField("picture", e.target.value)}
            fullWidth
          />
          {form.picture ? (
            <img
              src={resolvePicture(form.picture)}
              alt={form.pictureAlt || form.title || "Aperçu hub"}
              style={{ maxWidth: 240, height: "auto" }}
            />
          ) : null}
          <TextField
            label="Alt image"
            value={form.pictureAlt}
            onChange={(e) => setField("pictureAlt", e.target.value)}
            fullWidth
          />
          <Stack direction="row" spacing={2} alignItems="center">
            <Stack direction="row" spacing={1} alignItems="center">
              <Switch
                checked={form.enabled}
                onChange={(e) => setField("enabled", e.target.checked)}
                inputProps={{ "aria-label": "Publié" }}
              />
              <Typography>Publié</Typography>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <Switch
                checked={form.sitemapEnable}
                onChange={(e) => setField("sitemapEnable", e.target.checked)}
                inputProps={{ "aria-label": "Inclure dans le sitemap" }}
              />
              <Typography>Sitemap</Typography>
            </Stack>
          </Stack>
        </Stack>

        <Typography variant="h5">Articles du parcours</Typography>
        <Typography variant="body2" color="text.secondary">
          Les articles désactivés restent dans cette liste, mais le hub public les omet.
        </Typography>

        {items.map((item, index) => (
          <Stack
            key={item.articleId || `${item.slug}-${index}`}
            direction={{ xs: "column", md: "row" }}
            spacing={1}
            alignItems={{ md: "center" }}
            sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1.5 }}
          >
            <Typography sx={{ minWidth: 28 }}>{index + 1}.</Typography>
            <Stack sx={{ flex: 1 }} spacing={0.5}>
              <Typography variant="subtitle2">{item.title || item.articleId}</Typography>
              <Typography variant="body2" color="text.secondary">
                {item.type || "?"} / {item.slug || "slug inconnu"}
              </Typography>
              <Stack direction="row" spacing={1}>
                {item.missing ? <Chip size="small" color="error" label="Introuvable" /> : null}
                {item.enabled === false ? <Chip size="small" color="warning" label="Désactivé" /> : null}
              </Stack>
            </Stack>
            <TextField
              label="Libellé d'étape"
              value={item.stepLabel || ""}
              onChange={(e) => setStepLabel(index, e.target.value)}
              size="small"
              sx={{ minWidth: 220 }}
            />
            <IconButton
              aria-label="Monter"
              onClick={() => moveItem(index, -1)}
              disabled={index === 0}
            >
              <Iconify icon="eva:arrow-upward-fill" />
            </IconButton>
            <IconButton
              aria-label="Descendre"
              onClick={() => moveItem(index, 1)}
              disabled={index === items.length - 1}
            >
              <Iconify icon="eva:arrow-downward-fill" />
            </IconButton>
            <IconButton aria-label="Retirer" color="error" onClick={() => removeItem(index)}>
              <Iconify icon="eva:trash-2-outline" />
            </IconButton>
          </Stack>
        ))}

        <Typography variant="h6">Ajouter un article</Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel id="hub-picker-type">Type</InputLabel>
            <Select
              labelId="hub-picker-type"
              label="Type"
              value={pickerType}
              onChange={(e) => setPickerType(e.target.value)}
            >
              {types.map((type) => (
                <MenuItem key={type.id || type.name} value={type.name}>
                  {type.title || type.name}
                </MenuItem>
              ))}
              {types.every((type) => type.name !== "BLOG") ? (
                <MenuItem value="BLOG">BLOG</MenuItem>
              ) : null}
            </Select>
          </FormControl>
          <TextField
            label="Recherche titre"
            value={pickerSearch}
            onChange={(e) => setPickerSearch(e.target.value)}
            fullWidth
          />
        </Stack>
        <Stack spacing={1}>
          {pickerOptions.map((option) => (
            <Stack
              key={option.id}
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ borderBottom: "1px solid", borderColor: "divider", py: 0.5 }}
            >
              <Typography sx={{ flex: 1 }}>
                {option.title}
                {option.enabled === false ? " (désactivé)" : ""}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                disabled={selectedIds.has(option.id)}
                onClick={() => addArticle(option)}
              >
                {selectedIds.has(option.id) ? "Déjà ajouté" : "Ajouter"}
              </Button>
            </Stack>
          ))}
          {pickerOptions.length === 0 ? (
            <Typography color="text.secondary">Aucun article pour ce filtre.</Typography>
          ) : null}
        </Stack>
      </Stack>
    </>
  );
};

export default Hub;
