import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Container,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import Scrollbar from "../../designComponents/scrollbar";
import Iconify from "../../designComponents/iconify";
import HubService from "../../services/hub.service.js";

const Hubs = () => {
  const [list, setList] = useState([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    HubService.getAll().then(
      (response) => {
        setList(response.data || []);
        setMessage("");
      },
      (error) => {
        console.error(error);
        setList([]);
        setMessage("Erreur chargement des hubs");
      }
    );
  }, []);

  return (
    <>
      <title>Hubs</title>
      <Container>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }} mb={5}>
          <Typography variant="h4" gutterBottom>
            Hubs
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/hub/create")}
            startIcon={<Iconify icon="eva:plus-fill" />}
          >
            Nouveau hub
          </Button>
        </Stack>
        {message ? (
          <Typography color="error" sx={{ mb: 2 }}>
            {message}
          </Typography>
        ) : null}
        <Card>
          <Scrollbar>
            <TableContainer sx={{ minWidth: 720 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Titre</TableCell>
                    <TableCell>Slug</TableCell>
                    <TableCell>Publié</TableCell>
                    <TableCell>Sitemap</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {list.map((row) => (
                    <TableRow hover key={row.id} tabIndex={-1}>
                      <TableCell>
                        <Typography variant="subtitle2" noWrap>
                          {row.title}
                        </Typography>
                      </TableCell>
                      <TableCell>{row.slug}</TableCell>
                      <TableCell>{row.enabled ? "Oui" : "Non"}</TableCell>
                      <TableCell>{row.sitemapEnable ? "Oui" : "Non"}</TableCell>
                      <TableCell align="right">
                        <IconButton
                          onClick={() => navigate(`/hub/${row.id}`)}
                          aria-label={`Éditer ${row.title || row.slug}`}
                        >
                          <Iconify icon="eva:edit-fill" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {list.length === 0 && !message ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                        Aucun hub
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </TableContainer>
          </Scrollbar>
        </Card>
      </Container>
    </>
  );
};

export default Hubs;
