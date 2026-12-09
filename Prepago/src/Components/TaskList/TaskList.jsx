
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Checkbox,
  IconButton,
  Chip,
  Tooltip
} from "@mui/material";

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy
} from "firebase/firestore";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";

import db from "../../Firebase/config";
import "./TaskList.css";

const TaskList = () => {
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const tareasRef = collection(db, "tareas");
    const consulta = query(tareasRef, orderBy("fechaCreacion", "desc"));

    const unsubscribe = onSnapshot(
      consulta,
      (snapshot) => {
        const listaTareas = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data()
        }));

        setTareas(listaTareas);
        setLoading(false);
        setError("");
      },
      (error) => {
        console.error("Error al consultar tareas:", error);
        setError("No fue posible cargar tus tareas.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const cambiarEstado = async (id, estadoActual) => {
    try {
      await updateDoc(doc(db, "tareas", id), {
        completada: !estadoActual
      });
    } catch (error) {
      console.error("Error al actualizar tarea:", error);
      setError("No se pudo actualizar el estado de la tarea.");
    }
  };

  const eliminarTarea = async (id) => {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas eliminar esta tarea?"
    );

    if (!confirmar) return;

    try {
      await deleteDoc(doc(db, "tareas", id));
    } catch (error) {
      console.error("Error al eliminar tarea:", error);
      setError("No se pudo eliminar la tarea.");
    }
  };

  const obtenerColorPrioridad = (prioridad) => {
    switch (prioridad) {
      case "Alta":
        return "alta";
      case "Media":
        return "media";
      case "Baja":
        return "baja";
      default:
        return "media";
    }
  };

  if (loading) {
    return (
      <Box className="task-list-loading">
        <CircularProgress sx={{ color: "#c16c8a" }} />
        <Typography>Cargando tus pendientes...</Typography>
      </Box>
    );
  }

  return (
    <Box className="task-list-container">

      <Box className="task-list-header">
        <Box>
          <Typography className="task-list-subtitle">
            TU ESPACIO PERSONAL
          </Typography>

          <Typography className="task-list-title">
            Mis tareas<span>.</span>
          </Typography>

          <Typography className="task-list-description">
            Cada pendiente tiene su momento. Organiza el tuyo.
          </Typography>
        </Box>

        <Box className="task-list-counter">
          <FavoriteBorderIcon />
          <Typography>{tareas.length} tareas</Typography>
        </Box>
      </Box>

      {error && (
        <Typography className="task-list-error">
          {error}
        </Typography>
      )}

      {tareas.length === 0 ? (
        <Box className="task-list-empty">
          <FavoriteBorderIcon className="empty-icon" />

          <Typography className="empty-title">
            Un espacio para nuevos comienzos
          </Typography>

          <Typography className="empty-description">
            Todavía no tienes tareas registradas.
            Añade tu primera actividad y empieza a organizarte.
          </Typography>
        </Box>
      ) : (
        <Box className="task-list-items">
          {tareas.map((tarea) => (
            <Box
              key={tarea.id}
              className={`task-item ${tarea.completada ? "completed" : ""}`}
            >

              <Checkbox
                checked={Boolean(tarea.completada)}
                onChange={() =>
                  cambiarEstado(tarea.id, Boolean(tarea.completada))
                }
                icon={<RadioButtonUncheckedIcon />}
                checkedIcon={<CheckCircleOutlineIcon />}
                className="task-checkbox"
              />

              <Box className="task-item-content">
                <Typography className="task-item-title">
                  {tarea.titulo}
                </Typography>

                {tarea.descripcion && (
                  <Typography className="task-item-description">
                    {tarea.descripcion}
                  </Typography>
                )}

                <Box className="task-item-tags">
                  <Chip
                    label={tarea.categoria}
                    className="task-category"
                    size="small"
                  />

                  <Chip
                    label={`Prioridad ${tarea.prioridad}`}
                    className={`task-priority ${obtenerColorPrioridad(tarea.prioridad)}`}
                    size="small"
                  />

                  <Typography className="task-status">
                    {tarea.completada ? "Completada" : "Pendiente"}
                  </Typography>
                </Box>
              </Box>

              <Tooltip title="Eliminar tarea">
                <IconButton
                  onClick={() => eliminarTarea(tarea.id)}
                  className="task-delete-button"
                  aria-label="Eliminar tarea"
                >
                  <DeleteOutlineIcon />
                </IconButton>
              </Tooltip>

            </Box>
          ))}
        </Box>
      )}

    </Box>
  );
};

export default TaskList;
