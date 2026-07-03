import React from 'react';
import { makeStyles } from '@mui/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

const useStyles = makeStyles(theme => ({
  root: {
    width: '65%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  table: {
    minWidth: 450,
  },
}));

// function createData(name, calories) {
//   return { name, calories };
// }

// const rows = [
//   createData('Web Product', 'Silver Plan'),
//   createData('Subscription Type', 'Termed'),
//   createData('Start Date', '06/10/2019'),
//   createData('Status', 'Active',),
//   createData('Initial Term', '12 Months'),
//   createData('Reneval Term', '12 Months'),
// ];

export default function SimpleTable(props) {
  const classes = useStyles();
  console.log("props" + props.rowData)

  return (

    <Paper className={classes.root}>

      <Table className={classes.table}  >



        <TableBody  >
          {props.rowData.map(rowData =>
          (
            <TableRow key={rowData.name}  >

              <TableCell component="th" scope="row" style={{ borderBottom: '0px' }} >
                {rowData.name}
              </TableCell>
              <TableCell style={{ borderBottom: '0px' }} align="right">{rowData.calories}</TableCell>


            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}
