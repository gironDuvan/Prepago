
import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  Alert,
  CircularProgress
} from "@mui/material";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import db from "../../Firebase/config";
import "./TaskForm.css";

const TaskForm = () => {
  const [tarea, setTarea] = useState({
    titulo: "",
    descripcion: "",
    categoria: "Personal",
    prioridad: "Media",
    completada: false
  });

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const handleChange = (e) => {
    setTarea({
      ...tarea,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!tarea.titulo.trim()) {
      setMensaje("Escribe un título para tu tarea.");
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, "tareas"), {
        titulo: tarea.titulo.trim(),
        descripcion: tarea.descripcion.trim(),
        categoria: tarea.categoria,
        prioridad: tarea.prioridad,
        completada: false,
        fechaCreacion: serverTimestamp()
      });

      setTarea({
        titulo: "",
        descripcion: "",
        categoria: "Personal",
        prioridad: "Media",
        completada: false
      });

      setMensaje("¡Tu tarea ha sido guardada con éxito!");

    } catch (error) {
      console.error("Error al guardar la tarea:", error);
      setMensaje("No se pudo guardar la tarea. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="task-form-container">
      <Box className="task-form-header">
        <Typography className="task-form-subtitle">
          ORGANIZA TUS DÍAS
        </Typography>

        <Typography className="task-form-title">
          Una cosa a la vez<span>.</span>
        </Typography>

        <Typography className="task-form-description">
          Cada pequeño paso también cuenta. Añade algo nuevo a tu lista.
        </Typography>
      </Box>

      {mensaje && (
        <Alert
          severity={
            mensaje.includes("éxito") ? "success" : "error"
          }
          className="task-form-alert"
        >
          {mensaje}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} className="task-form">

        <TextField
          fullWidth
          label="Título de la tarea"
          name="titulo"
          value={tarea.titulo}
          onChange={handleChange}
          placeholder="¿Qué tienes pendiente?"
          required
          inputProps={{ maxLength: 80 }}
        />

        <TextField
          fullWidth
          multiline
          rows={3}
          label="Descripción"
          name="descripcion"
          value={tarea.descripcion}
          onChange={handleChange}
          placeholder="Añade algunos detalles..."
          inputProps={{ maxLength: 300 }}
        />

        <Box className="task-form-row">
          <TextField
            select
            fullWidth
            label="Categoría"
            name="categoria"
            value={tarea.categoria}
            onChange={handleChange}
          >
            <MenuItem value="Trabajo">Trabajo</MenuItem>
            <MenuItem value="Estudio">Estudio</MenuItem>
            <MenuItem value="Personal">Personal</MenuItem>
          </TextField>

          <TextField
            select
            fullWidth
            label="Prioridad"
            name="prioridad"
            value={tarea.prioridad}
            onChange={handleChange}
          >
            <MenuItem value="Alta">Alta</MenuItem>
            <MenuItem value="Media">Media</MenuItem>
            <MenuItem value="Baja">Baja</MenuItem>
          </TextField>
        </Box>

        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={loading}
          className="task-form-button"
        >
          {loading ? (
            <CircularProgress size={23} color="inherit" />
          ) : (
            "Guardar tarea ✦"
          )}
        </Button>

      </Box>

      <Typography className="task-form-footer">
        Hecho con intención. Un día a la vez ♡
      </Typography>
    </Box>
  );
};

export default TaskForm;
