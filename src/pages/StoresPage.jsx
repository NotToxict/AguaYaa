import React, { useState, useEffect } from 'react'; // Añadir useState y useEffect
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Container,
  Grid,
  Rating,
  Typography,
  CircularProgress, // Para el indicador de carga
  Alert, // Para mostrar errores
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { fetchStores } from '../services/storeService'; // <-- Importar el servicio

export default function StoresPage() {
  // Quitar la obtención directa de 'stores' del contexto
  const { setStoreId, storeId: currentStoreId } = useStore();
  const { items, clear } = useCart();
  const navigate = useNavigate();

  // Estados para manejar la carga y los datos
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Efecto para cargar las tiendas al montar el componente
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchStores()
      .then((data) => {
        setStores(data);
      })
      .catch((err) => {
        console.error("Error al cargar tiendas:", err);
        setError("No se pudieron cargar las tiendas. Intenta de nuevo más tarde.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []); // El array vacío asegura que se ejecute solo una vez al montar

  const handleSelect = (id) => {
    const switching = currentStoreId && currentStoreId !== id;
    const hasCart = items.length > 0;
    if (switching && hasCart) {
      const ok = window.confirm('Cambiar de tienda vaciará tu carrito. ¿Continuar?');
      if (!ok) return;
      clear();
    }
    setStoreId(id);
    navigate('/catalog');
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 6, mb: { xs: 10, md: 6 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        Tiendas cercanas
      </Typography>

      {/* Indicador de Carga */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Mensaje de Error */}
      {error && !loading && (
        <Alert severity="error" sx={{ my: 2 }}>
          {error}
        </Alert>
      )}

      {/* Lista de Tiendas (solo si no hay carga y no hay error) */}
      {!loading && !error && stores.length === 0 && (
          <Typography color="text.secondary">No hay tiendas disponibles por el momento.</Typography>
      )}

      {!loading && !error && stores.length > 0 && (
        <Grid container spacing={2}>
          {stores.map((s) => (
            <Grid item key={s.id} xs={12} sm={6} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight={700}>{s.name}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, color: 'text.secondary' }}>
                    <Rating value={s.rating} precision={0.1} readOnly size="small" />
                    <Typography variant="body2">{s.rating.toFixed(1)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mt: 1.5, color: 'text.secondary' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <AccessTimeIcon fontSize="small" />
                      <Typography variant="body2">{s.etaMin} min</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocalShippingIcon fontSize="small" />
                      <Typography variant="body2">Envío ${s.deliveryFee}</Typography>
                    </Box>
                  </Box>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Button fullWidth variant="contained" onClick={() => handleSelect(s.id)}>
                    Entrar a la tienda
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}