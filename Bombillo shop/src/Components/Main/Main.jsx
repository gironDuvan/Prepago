import React from "react";
import { Box, Typography } from "@mui/material";

import ProductList from "../ProductList/ProductList";

import "./Main.css";

const Main = () => {
  return (
    <Box component="main" className="main-container">

      <Box className="main-header">
        <Typography variant="h4" className="main-title">
          Panel de productos
        </Typography>

        <Typography variant="body1" className="main-subtitle">
          Administra los productos y el inventario de tu licorería.
        </Typography>
      </Box>

      <Box className="main-content">
        <ProductList />
      </Box>

    </Box>
  );
};

export default Main;