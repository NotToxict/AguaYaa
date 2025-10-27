import React, { useMemo, useState, useEffect } from 'react'; // Asegúrate que useEffect esté importado
import {
  Container,
  Grid,
  Typography,
  TextField,
  InputAdornment,
  Alert,
  Link as MLink,
  Box, // Importar Box
  CircularProgress, // Importar CircularProgress
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
// Importar el servicio
import { fetchProductsByStore } from '../services/storeService';

export default function CatalogPage() {
  const [q, setQ] = useState('');
  // Obtener 'store' (que ya se basa en storeId) y 'storeId' directamente
  const { store, storeId } = useStore();
  const navigate = useNavigate();

  // Estados para los productos, carga y error
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false); // Inicia en false, se activa al seleccionar tienda
  const [error, setError] = useState(null);

  // Efecto para redirigir si no hay tienda seleccionada
  useEffect(() => {
    if (!storeId) {
      console.log("No storeId found, navigating to /stores");
      navigate('/stores');
    }
  }, [storeId, navigate]);

  // Efecto para cargar productos cuando cambia el storeId (y es válido)
  useEffect(() => {
    if (storeId) {
      setLoading(true);
      setError(null);
      setProducts([]); // Limpiar productos anteriores mientras carga
      console.log(`Fetching products for storeId: ${storeId}`); // Debugging
      fetchProductsByStore(storeId)
        .then((data) => {
          console.log("Products fetched:", data); // Debugging
          setProducts(data);
        })
        .catch((err) => {
          console.error("Error fetching products:", err);
          setError("No se pudieron cargar los productos de esta tienda.");
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [storeId]); // Dependencia: storeId

  // Filtrado de productos (sin cambios, pero ahora usa el estado 'products')
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return products;
    return products.filter((p) =>
      [p.name, p.size].filter(Boolean).some((t) => String(t).toLowerCase().includes(term)) // Añadido String() para seguridad
    );
  }, [q, products]);

  // Si no hay tienda (aún cargando o redirigiendo), no mostrar nada
  if (!store) return null; // O un indicador de carga global si prefieres

  return (
    <Container maxWidth="lg" sx={{ mt: 3, mb: { xs: 10, md: 6 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 1 }}>
        {store.name}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Entrega aprox. {store.etaMin} min • Envío ${store.deliveryFee} • <MLink component={RouterLink} to="/stores">Cambiar de tienda</MLink>
      </Typography>

      <TextField
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar agua, garrafones, packs…"
        fullWidth
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
        disabled={loading || error} // Deshabilitar búsqueda mientras carga o hay error
      />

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

      {/* Resultados de Búsqueda Vacíos (solo si no hay carga ni error) */}
      {!loading && !error && products.length > 0 && filtered.length === 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          No encontramos productos que coincidan con “{q}”.
        </Alert>
      )}

      {/* Mensaje si la tienda no tiene productos (solo si no hay carga ni error) */}
      {!loading && !error && products.length === 0 && (
          <Typography color="text.secondary">Esta tienda no tiene productos disponibles por el momento.</Typography>
      )}

      {/* Grid de Productos (solo si no hay carga ni error y hay productos filtrados) */}
      {!loading && !error && filtered.length > 0 && (
        <Grid container spacing={2}>
          {filtered.map((p) => {
            // Asegurarse de pasar el storeId al ProductCard
            const productWithStoreId = { ...p, storeId: store.id };
            return (
              <Grid item key={p.id} xs={12} sm={6} md={4} lg={3}>
                <ProductCard product={productWithStoreId} />
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}