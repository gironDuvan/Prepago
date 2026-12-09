import React from "react";
import { Box, Typography } from "@mui/material";

import TaskForm from "../TaskForm/TaskForm";
import TaskList from "../TaskList/TaskList";

import "./Main.css";

const Main = () => {
  return (
    <Box component="main" className="main-container">

      <Box className="main-welcome">
        <Typography className="main-welcome-subtitle">
          BIENVENIDO A PREPAGO
        </Typography>

        <Typography className="main-welcome-title">
          Tus días, tus planes<span>.</span>
        </Typography>

        <Typography className="main-welcome-description">
          Organiza tus pendientes, disfruta tus pequeños logros
          y dale espacio a lo que realmente importa.
        </Typography>
      </Box>

      <Box className="main-content">

        <Box className="main-form-section">
          <TaskForm />
        </Box>

        <Box className="main-list-section">
          <TaskList />
        </Box>

      </Box>

    </Box>
  );
};

export default Main;