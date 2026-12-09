
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Tooltip
} from "@mui/material";

import {
  collection,
  onSnapshot,
  deleteDoc,
  doc
} from "firebase/firestore";

import {
  Search,
  Edit,
  Delete,
  Add,
  Inventory2
} from "@mui/icons-material";

import db from "../../Firebase/config";
import ProductForm from "../ProductForm/ProductForm";
import "./ProductList.css";

const ProductList = () => {

  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [cargando, setCargando] = useState(true);

  const [productoEditar, setProductoEditar] = useState(null);
  const [modalFormulario, setModalFormulario] = useState(false);

  const [productoEliminar, setProductoEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const [error, setError] = useState("");

  const categorias = [
    "Aguardiente",
    "Ron",
    "Whisky",
    "Vodka",
    "Tequila",
    "Cerveza",
    "Vino",
    "Gaseosa",
    "Energizante",
    "Agua",
    "Otros"
  ];

  // Obtener productos de Firebase en tiempo real
  useEffect(() => {

    const referencia = collection(db, "Productos");

    const cancelarSuscripcion = onSnapshot(
      referencia,
      (snapshot) => {

        const listaProductos = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data()
        }));

        listaProductos.sort((a, b) =>
          (a.nombre || "").localeCompare(b.nombre || "")
        );

        setProductos(listaProductos);
        setCargando(false);
        setError("");
      },
      (err) => {
        console.error("Error al consultar productos:", err);
        setError("No se pudieron cargar los productos.");
        setCargando(false);
      }
    );

    return () => cancelarSuscripcion();

  }, []);

  // Filtrar productos
  const productosFiltrados = productos.filter((producto) => {

    const coincideNombre = (producto.nombre || "")
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideCategoria =
      categoriaFiltro === "" ||
      producto.categoria === categoriaFiltro;

    return coincideNombre && coincideCategoria;
  });

  // Abrir formulario para registrar
  const abrirFormulario = () => {
    setProductoEditar(null);
    setModalFormulario(true);
  };

  // Abrir formulario para editar
  const editarProducto = (producto) => {
    setProductoEditar(producto);
    setModalFormulario(true);
  };

  // Cerrar formulario
  const cerrarFormulario = () => {
    setModalFormulario(false);
    setProductoEditar(null);
  };

  // Eliminar producto
  const eliminarProducto = async () => {

    if (!productoEliminar) return;

    setEliminando(true);

    try {

      await deleteDoc(
        doc(db, "productos", productoEliminar.id)
      );

      setProductoEliminar(null);

    } catch (err) {

      console.error("Error al eliminar producto:", err);
      setError("No se pudo eliminar el producto.");

    } finally {

      setEliminando(false);

    }
  };

  // Determinar estado del inventario
  const obtenerEstado = (cantidad) => {

    if (cantidad === 0) {
      return {
        texto: "Agotado",
        color: "error"
      };
    }

    if (cantidad <= 5) {
      return {
        texto: "Stock bajo",
        color: "warning"
      };
    }

    return {
      texto: "Disponible",
      color: "success"
    };
  };

  // Formatear precios en pesos colombianos
  const formatoPrecio = (precio) => {

    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(precio || 0);

  };

  return (

    <Box className="product-list-container">

      {/* Encabezado */}
      <Box className="product-list-header">

        <Box>
          <Typography variant="h5" className="product-list-title">
            Gestión de productos
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Administra los productos de tu licorería.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={abrirFormulario}
        >
          Nuevo producto
        </Button>

      </Box>

      {/* Resumen */}
      <Box className="product-list-summary">

        <Paper className="product-summary-card" elevation={1}>

          <Inventory2 color="primary" />

          <Box>
            <Typography variant="body2" color="text.secondary">
              Total de productos
            </Typography>

            <Typography variant="h5" fontWeight="bold">
              {productos.length}
            </Typography>
          </Box>

        </Paper>

        <Paper className="product-summary-card" elevation={1}>

          <Inventory2 color="success" />

          <Box>
            <Typography variant="body2" color="text.secondary">
              Disponibles
            </Typography>

            <Typography variant="h5" fontWeight="bold">
              {productos.filter(p => Number(p.cantidad) > 5).length}
            </Typography>
          </Box>

        </Paper>

        <Paper className="product-summary-card" elevation={1}>

          <Inventory2 color="warning" />

          <Box>
            <Typography variant="body2" color="text.secondary">
              Stock bajo
            </Typography>

            <Typography variant="h5" fontWeight="bold">
              {productos.filter(p =>
                Number(p.cantidad) > 0 &&
                Number(p.cantidad) <= 5
              ).length}
            </Typography>
          </Box>

        </Paper>

        <Paper className="product-summary-card" elevation={1}>

          <Inventory2 color="error" />

          <Box>
            <Typography variant="body2" color="text.secondary">
              Agotados
            </Typography>

            <Typography variant="h5" fontWeight="bold">
              {productos.filter(p => Number(p.cantidad) === 0).length}
            </Typography>
          </Box>

        </Paper>

      </Box>

      {/* Mensaje de error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Filtros */}
      <Paper className="product-list-filters" elevation={1}>

        <TextField
          fullWidth
          placeholder="Buscar producto por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          InputProps={{
            startAdornment: <Search color="action" sx={{ mr: 1 }} />
          }}
        />

        <TextField
          select
          fullWidth
          label="Filtrar por categoría"
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
        >

          <MenuItem value="">
            Todas las categorías
          </MenuItem>

          {categorias.map((categoria) => (
            <MenuItem key={categoria} value={categoria}>
              {categoria}
            </MenuItem>
          ))}

        </TextField>

      </Paper>

      {/* Tabla de productos */}
      <TableContainer component={Paper} className="product-table-container">

        <Table>

          <TableHead>
            <TableRow>
              <TableCell>Producto</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell>Precio compra</TableCell>
              <TableCell>Precio venta</TableCell>
              <TableCell>Existencias</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>

            {cargando ? (

              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress size={30} />
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Cargando productos...
                  </Typography>
                </TableCell>
              </TableRow>

            ) : productosFiltrados.length === 0 ? (

              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography color="text.secondary" sx={{ py: 3 }}>
                    No se encontraron productos.
                  </Typography>
                </TableCell>
              </TableRow>

            ) : (

              productosFiltrados.map((producto) => {

                const estado = obtenerEstado(
                  Number(producto.cantidad || 0)
                );

                return (

                  <TableRow key={producto.id} hover>

                    <TableCell>
                      <Typography fontWeight="600">
                        {producto.nombre}
                      </Typography>

                      <Typography variant="caption" color="text.secondary">
                        {producto.proveedor || "Sin proveedor"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {producto.categoria}
                    </TableCell>

                    <TableCell>
                      {formatoPrecio(producto.precioCompra)}
                    </TableCell>

                    <TableCell>
                      {formatoPrecio(producto.precioVenta)}
                    </TableCell>

                    <TableCell>
                      {producto.cantidad} unidades
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={estado.texto}
                        color={estado.color}
                        size="small"
                      />
                    </TableCell>

                    <TableCell align="center">

                      <Tooltip title="Editar producto">
                        <IconButton
                          color="primary"
                          onClick={() => editarProducto(producto)}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Eliminar producto">
                        <IconButton
                          color="error"
                          onClick={() => setProductoEliminar(producto)}
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>

                    </TableCell>

                  </TableRow>

                );

              })

            )}

          </TableBody>

        </Table>

      </TableContainer>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Mostrando {productosFiltrados.length} de {productos.length} productos.
      </Typography>

      {/* Modal para registrar o editar */}
      <Dialog
        open={modalFormulario}
        onClose={cerrarFormulario}
        fullWidth
        maxWidth="md"
      >

        <DialogContent sx={{ p: 1 }}>
          <ProductForm
            key={productoEditar?.id || "nuevo"}
            productoEditar={productoEditar}
            onGuardar={cerrarFormulario}
          />
        </DialogContent>

      </Dialog>

      {/* Confirmación de eliminación */}
      <Dialog
        open={Boolean(productoEliminar)}
        onClose={() => {
          if (!eliminando) setProductoEliminar(null);
        }}
      >

        <DialogTitle>
          Eliminar producto
        </DialogTitle>

        <DialogContent>
          ¿Estás seguro de que deseas eliminar
          {" "}<strong>{productoEliminar?.nombre}</strong>?
          Esta acción no se puede deshacer.
        </DialogContent>

        <DialogActions>

          <Button
            onClick={() => setProductoEliminar(null)}
            disabled={eliminando}
          >
            Cancelar
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={eliminarProducto}
            disabled={eliminando}
          >
            {eliminando ? "Eliminando..." : "Eliminar"}
          </Button>

        </DialogActions>

      </Dialog>

    </Box>

  );

};

export default ProductList;
