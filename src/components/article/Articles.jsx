import React, {useEffect, useState, useCallback} from "react";
import EventBus from "../../common/EventBus";
import ArticleService from "../../services/article.service";
import {
    Stack,
    Button,
    Container,
    Typography,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Alert,
    Snackbar
} from '@mui/material';
import Iconify from "../../designComponents/iconify";
import {useNavigate, useSearchParams} from "react-router-dom";
import typeService from "../../services/type.service";
import ArticleTable from "../../designComponents/article/ArticleTable.jsx";

const Articles = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [list, setList] = useState([]);
    const [types, setTypes] = useState([]);
    const [bulkLoading, setBulkLoading] = useState(false);
    const [bulkMessage, setBulkMessage] = useState("");
    const [bulkOk, setBulkOk] = useState(null);
    
    // State is now managed in the parent component
    const [type, setType] = useState(searchParams.get('type') || '');
    const [filterName, setFilterName] = useState(searchParams.get('query') || '');
    const [page, setPage] = useState(parseInt(searchParams.get('page') || '0', 10));

    const navigate = useNavigate();

    const fetchArticles = useCallback(() => {
        const currentType = searchParams.get('type') || '';
        const currentSitemap = searchParams.get('sitemapAdded') || '';
        const currentEnabled = searchParams.get('enabled') || '';
        const currentQuery = searchParams.get('query') || '';

        // The API call should not handle client-side pagination
        ArticleService.getAll(currentType, "FR", currentSitemap, currentEnabled, currentQuery).then(
            (response) => {
                setList(response.data);
            },
            (error) => {
                const _content =
                    (error.response &&
                        error.response.data &&
                        error.response.data.message) ||
                    error.message ||
                    error.toString();

                setList([]); // Set to empty array on error
                console.error(_content);

                if (error.response && error.response.status === 401) {
                    EventBus.dispatch("logout");
                }
            }
        );
    }, [searchParams]);

    useEffect(() => {
        fetchArticles();
    }, [fetchArticles]);

    useEffect(() => {
        typeService.getAll().then(
            (response) => {
                setTypes(response.data);
            },
            (error) => {
                console.error("Failed to fetch types", error);
            }
        );
    }, []);

    const onChangeType = (e) => {
        const newType = e.target.value;
        setType(newType);
        setPage(0);

        const newSearchParams = new URLSearchParams(searchParams);
        if (newType) {
            newSearchParams.set('type', newType);
        } else {
            newSearchParams.delete('type');
        }
        newSearchParams.set('page', '0');
        setSearchParams(newSearchParams);
    };

    const onFilterNameChange = (value) => {
        setFilterName(value);
        setPage(0);

        const newSearchParams = new URLSearchParams(searchParams);
        if (value) {
            newSearchParams.set('query', value);
        } else {
            newSearchParams.delete('query');
        }
        newSearchParams.set('page', '0');
        setSearchParams(newSearchParams);
    };

    const onPageChange = (event, newPage) => {
        setPage(newPage);
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.set('page', newPage.toString());
        setSearchParams(newSearchParams);
    };

    const createArticle = () => {
        navigate("/article/create");
    };

    const createArticles = () => {
        navigate("/article/createByList");
    };

    const regenerateAnchorsBulk = () => {
        const scopeLabel = type ? `type ${type}` : "TOUS les articles";
        if (!window.confirm(`Régénérer les anchors pour ${scopeLabel} ?`)) {
            return;
        }
        setBulkLoading(true);
        setBulkMessage("");
        setBulkOk(null);
        ArticleService.regenerateAnchorsBulk(type || undefined).then(
            (response) => {
                setBulkLoading(false);
                const updated = response.data?.updated ?? 0;
                const cacheOk = response.data?.cacheRevalidated === true;
                setBulkOk(true);
                setBulkMessage(
                    `${updated} article(s) mis à jour` +
                    (cacheOk ? " — cache invalidé" : " — cache : échec ou skip")
                );
                fetchArticles();
            },
            (error) => {
                setBulkLoading(false);
                setBulkOk(false);
                setBulkMessage(
                    error.response?.data?.message ||
                    error.message ||
                    error.toString()
                );
            }
        );
    };

    return (
        <>
            <title> Articles </title>

            <Container maxWidth="xl">
                <Stack direction="row" sx={{alignItems:"center", justifyContent:"space-between"}} mb={5}>
                    <Typography variant="h4" gutterBottom>
                        Articles
                    </Typography>
                    <Stack direction="row" sx={{alignItems:"center", gap: 1}} flexWrap="wrap" justifyContent="flex-end">
                        <Button
                            variant="outlined"
                            onClick={regenerateAnchorsBulk}
                            disabled={bulkLoading}
                        >
                            {bulkLoading ? "Régénération…" : "Régénérer anchors"}
                        </Button>
                        <Button variant="contained" onClick={createArticle} startIcon={<Iconify icon="eva:plus-fill"/>}>
                            New Article
                        </Button>
                        <Button variant="contained" onClick={createArticles} startIcon={<Iconify icon="eva:plus-fill"/>}>
                            New Articles
                        </Button>
                    </Stack>
                </Stack>

                <Snackbar
                    open={Boolean(bulkMessage)}
                    autoHideDuration={8000}
                    onClose={() => setBulkMessage("")}
                    anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                >
                    <Alert
                        onClose={() => setBulkMessage("")}
                        severity={bulkOk === false ? "error" : "success"}
                        sx={{ width: "100%" }}
                    >
                        {bulkMessage}
                    </Alert>
                </Snackbar>

                <Box sx={{minWidth: 120, mb: 3}}>
                    <FormControl sx={{m: 1, minWidth: 480}}>
                        <InputLabel id="type-select-label">Type</InputLabel>
                        <Select
                            labelId="type-select-label"
                            value={type}
                            onChange={onChangeType}
                            label="Type"
                        >
                            <MenuItem value="">
                                <em>None</em>
                            </MenuItem>
                            {types?.map(typeOption => (
                                <MenuItem key={typeOption.id} value={typeOption.name}>{typeOption.name}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>

                <ArticleTable
                    articles={list}
                    onArticleUpdate={fetchArticles}
                    filterName={filterName}
                    onFilterName={onFilterNameChange}
                    page={page}
                    onPageChange={onPageChange}
                />

            </Container>
        </>
    );
};

export default Articles;
