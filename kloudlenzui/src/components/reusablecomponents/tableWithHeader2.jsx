import React from 'react';
import { makeStyles } from '@mui/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { inherits } from 'util';

const useStyles = makeStyles(theme => ({
  root: {
    width: '100%',
    marginTop: theme.spacing(3),
    overflowX: 'auto',
  },
  table: {
    minWidth: 650,
  },
}));

function createData(invoiceNumber, accountName, invoiceDate, dueDate, amount, balance, status) {
  return { invoiceNumber, accountName, invoiceDate, dueDate, amount, balance, status };
}

// const rows = [
//     createData('INV000234', 'Try Woodland','06/10/2019','06/10/2019',247.75,'$0','Paid'),
//     createData('INV000087', 'Try Woodland','05/29/2019','06/10/2019',329.25,'$0','Paid'),
//     createData('INV000274', 'Try Woodland','06/23/2019','06/10/2019',329.25,'$329.25','Posted'),

// ];

export default function SimpleTable(props) {
  const classes = useStyles();

  return (
    <Paper className={classes.root} style={{ background: '#f2f7fc' }}>
      <Table className={classes.table} style={{ border: 'solid', borderColor: '#175094', borderWidth: "1.5px" }}>
        <TableHead style={{ borderBottom: 'solid', borderBottomWidth: '2px', borderColor: '#175094' }}>
          <TableRow  >
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }} >Invoice Number</TableCell>

            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }} >Account Name</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Invoice Date&nbsp;</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Due Date&nbsp;</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Amount&nbsp;</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Balance&nbsp;</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Status&nbsp;</TableCell>
          </TableRow>
        </TableHead>
        <TableBody style={{ borderBottom: 'solid', borderBottomWidth: '2px', borderColor: '#175094' }}>
          {props.rows.map(row => (
            <TableRow style={{ borderBottom: 'solid', borderBottomWidth: '2px', borderColor: '#175094' }} key={row.name}>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} component="th" scope="row"> {row.invoiceNumber}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.accountName}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.invoiceDate}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.dueDate}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.amount}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.balance}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}
