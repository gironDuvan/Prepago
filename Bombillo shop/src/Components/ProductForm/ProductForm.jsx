
import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  MenuItem,
  Grid,
  Paper,
  Alert,
  CircularProgress
} from "@mui/material";
import { Add, Save, CleaningServices } from "@mui/icons-material";
import { collection, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import db from "../../Firebase/config";
import "./ProductForm.css";

const ProductForm = ({ productoEditar, onGuardar }) => {
  const [producto, setProducto] = useState({
    nombre: productoEditar?.nombre || "",
    descripcion: productoEditar?.descripcion || "",
    categoria: productoEditar?.categoria || "",
    precioCompra: productoEditar?.precioCompra || "",
    precioVenta: productoEditar?.precioVenta || "",
    cantidad: productoEditar?.cantidad || "",
    proveedor: productoEditar?.proveedor || ""
  });

  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProducto({
      ...producto,
      [name]: value
    });
  };

  const limpiarFormulario = () => {
    setProducto({
      nombre: "",
      descripcion: "",
      categoria: "",
      precioCompra: "",
      precioVenta: "",
      cantidad: "",
      proveedor: ""
    });

    setMensaje("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMensaje("");
    setError("");

    if (
      !producto.nombre.trim() ||
      !producto.categoria ||
      producto.precioCompra === "" ||
      producto.precioVenta === "" ||
      producto.cantidad === ""
    ) {
      setError("Por favor, completa todos los campos obligatorios.");
      return;
    }

    const precioCompra = Number(producto.precioCompra);
    const precioVenta = Number(producto.precioVenta);
    const cantidad = Number(producto.cantidad);

    if (
      !Number.isFinite(precioCompra) ||
      !Number.isFinite(precioVenta) ||
      !Number.isInteger(cantidad) ||
      precioCompra <= 0 ||
      precioVenta <= 0 ||
      cantidad < 0
    ) {
      setError("Verifica los precios y la cantidad ingresada.");
      return;
    }

    setCargando(true);

    try {
      const datosProducto = {
        nombre: producto.nombre.trim(),
        descripcion: producto.descripcion.trim(),
        categoria: producto.categoria,
        precioCompra,
        precioVenta,
        cantidad,
        proveedor: producto.proveedor.trim(),
        fechaActualizacion: serverTimestamp()
      };

      if (productoEditar?.id) {
        await updateDoc(
          doc(db, "Productos", productoEditar.id),
          datosProducto
        );

        setMensaje("Producto actualizado correctamente.");
      } else {
        await addDoc(collection(db, "Productos"), {
          ...datosProducto,
          fechaRegistro: serverTimestamp()
        });

        setMensaje("Producto registrado correctamente.");
        limpiarFormulario();
      }

      if (onGuardar) {
        onGuardar();
      }
    } catch (err) {
      console.error("Error al guardar el producto:", err);
      setError("No se pudo guardar el producto. Inténtalo nuevamente.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <Box className="product-form-container">
      <Paper elevation={2} className="product-form-paper">

        <Box className="product-form-header">
          <Box>
            <Typography variant="h5" className="product-form-title">
              {productoEditar ? "Editar producto" : "Registrar producto"}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Ingresa la información del producto de tu licorería.
            </Typography>
          </Box>

          <Add className="product-form-icon" />
        </Box>

        {mensaje && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {mensaje}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2.5}>

            <Grid item xs={12}>
              <Typography className="product-form-section">
                Información general
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Nombre del producto"
                name="nombre"
                value={producto.nombre}
                onChange={handleChange}
                placeholder="Ej. Aguardiente Amarillo"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                required
                label="Categoría"
                name="categoria"
                value={producto.categoria}
                onChange={handleChange}
              >
                {categorias.map((categoria) => (
                  <MenuItem key={categoria} value={categoria}>
                    {categoria}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Descripción"
                name="descripcion"
                value={producto.descripcion}
                onChange={handleChange}
                placeholder="Descripción del producto..."
              />
            </Grid>

            <Grid item xs={12}>
              <Typography className="product-form-section">
                Información comercial
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Precio de compra"
                name="precioCompra"
                value={producto.precioCompra}
                onChange={handleChange}
                inputProps={{ min: 0.01, step: "0.01" }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Precio de venta"
                name="precioVenta"
                value={producto.precioVenta}
                onChange={handleChange}
                inputProps={{ min: 0.01, step: "0.01" }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Cantidad disponible"
                name="cantidad"
                value={producto.cantidad}
                onChange={handleChange}
                inputProps={{ min: 0, step: 1 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Proveedor"
                name="proveedor"
                value={producto.proveedor}
                onChange={handleChange}
                placeholder="Nombre del proveedor"
              />
            </Grid>

            <Grid item xs={12}>
              <Box className="product-form-actions">

                <Button
                  variant="outlined"
                  color="inherit"
                  startIcon={<CleaningServices />}
                  onClick={limpiarFormulario}
                  disabled={cargando}
                >
                  Limpiar
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  startIcon={cargando ? <CircularProgress size={18} color="inherit" /> : <Save />}
                  disabled={cargando}
                >
                  {cargando
                    ? "Guardando..."
                    : productoEditar
                      ? "Actualizar producto"
                      : "Guardar producto"}
                </Button>

              </Box>
            </Grid>

          </Grid>
        </Box>
      </Paper>
    </Box>
  );
};

export default ProductForm;
