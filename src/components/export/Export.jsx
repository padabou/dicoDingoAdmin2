import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  Alert,
} from "@mui/material";
import typeService from "../../services/type.service";
import ArticleService from "../../services/article.service";
import ExportService from "../../services/export.service";
import ArticleTable from "../../designComponents/article/ArticleTable.jsx";

const Export = () => {
  const [types, setTypes] = useState([]);
  const [type, setType] = useState("");
  const [list, setList] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    typeService.getAll().then(
      (response) => setTypes(response.data || []),
      (err) => console.error("Failed to fetch types", err)
    );
  }, []);

  const fetchArticles = useCallback(() => {
    if (!type) {
      setList([]);
      return;
    }
    ArticleService.getAll(type, "FR", "", "true").then(
      (response) => setList(response.data || []),
      (err) => {
        setList([]);
        console.error(err);
      }
    );
  }, [type]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const onChangeType = (e) => {
    setType(e.target.value);
    setPage(0);
    setMessage("");
    setError("");
  };

  const runExport = async (action, successLabel) => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const filename = await action();
      setMessage(`Export téléchargé : ${filename}`);
    } catch (err) {
      const detail =
        err.response?.data?.message || err.message || err.toString();
      setError(`Échec export : ${detail}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 3 }}>
        Export catalogue JSON
      </Typography>
      <Typography variant="body2" sx={{ mb: 3, color: "text.secondary" }}>
        Shape publique (champs frontend). Type / tous : articles enabled uniquement.
      </Typography>

      <Stack spacing={3}>
        <FormControl sx={{ minWidth: 280 }}>
          <InputLabel id="export-type-label">Type</InputLabel>
          <Select
            labelId="export-type-label"
            label="Type"
            value={type}
            onChange={onChangeType}
          >
            <MenuItem value="">
              <em>Aucun (export global)</em>
            </MenuItem>
            {types?.map((typeOption) => (
              <MenuItem key={typeOption.id} value={typeOption.name}>
                {typeOption.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <Button
            variant="contained"
            disabled={loading || !type}
            onClick={() =>
              runExport(() => ExportService.exportByType(type), "type")
            }
          >
            Exporter le type
          </Button>
          <Button
            variant="outlined"
            disabled={loading}
            onClick={() => runExport(() => ExportService.exportAll(), "all")}
          >
            Exporter tout
          </Button>
        </Stack>

        {message && <Alert severity="success">{message}</Alert>}
        {error && <Alert severity="error">{error}</Alert>}

        {type && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Aperçu ({list.length} articles enabled)
            </Typography>
            <ArticleTable
              articles={list}
              onArticleUpdate={fetchArticles}
              page={page}
              onPageChange={(_e, newPage) => setPage(newPage)}
              filterName=""
              onFilterName={() => {}}
            />
          </Box>
        )}
      </Stack>
    </Container>
  );
};

export default Export;
