'use strict';

// @mui
import PropTypes from 'prop-types';
import { alpha, styled } from '@mui/material/styles';
import { Box, Card, CardActionArea, Typography } from '@mui/material';
import Iconify from "./iconify";
import { Link } from "react-router-dom";

// ----------------------------------------------------------------------

const StyledIcon = styled('div')(({ theme }) => ({
  margin: 'auto',
  display: 'flex',
  borderRadius: '50%',
  alignItems: 'center',
  width: theme.spacing(8),
  height: theme.spacing(8),
  justifyContent: 'center',
  marginBottom: theme.spacing(3),
}));

// ----------------------------------------------------------------------

AppWidgetSummary.propTypes = {
  color: PropTypes.string,
  icon: PropTypes.string,
  title: PropTypes.string.isRequired,
  total: PropTypes.number,
  link: PropTypes.string,
  sx: PropTypes.object,
};

export default function AppWidgetSummary({ title, total = 0, icon, color = 'primary', sx, link, ...other }) {
  const body = (
    <>
      <StyledIcon
        sx={{
          color: (theme) => theme.palette[color].dark,
          backgroundImage: (theme) =>
            `linear-gradient(135deg, ${alpha(theme.palette[color].dark, 0)} 0%, ${alpha(
              theme.palette[color].dark,
              0.24
            )} 100%)`,
        }}
      >
        <Iconify icon={icon} width={24} height={24} />
      </StyledIcon>

      <Typography variant="subtitle2" sx={{ opacity: 0.72 }}>
        {title}
      </Typography>
      <Typography variant="subtitle2" sx={{ opacity: 0.92 }}>
        {total}
      </Typography>
    </>
  );

  return (
    <Card
      sx={{
        py: 5,
        px: 5,
        boxShadow: 0,
        textAlign: 'center',
        color: (theme) => theme.palette[color].darker,
        bgcolor: (theme) => theme.palette[color].lighter,
        ...sx,
      }}
      {...other}
    >
      {link ? (
        <CardActionArea component={Link} to={link}>
          {body}
        </CardActionArea>
      ) : (
        <Box>{body}</Box>
      )}
    </Card>
  );
}
