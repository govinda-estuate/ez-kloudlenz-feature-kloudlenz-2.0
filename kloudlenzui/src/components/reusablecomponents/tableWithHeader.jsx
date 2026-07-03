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

function createData(refereceNumber, accountName, paymentDate, type, amount, paidInvoices, status) {
  return { refereceNumber, accountName, paymentDate, type, amount, paidInvoices, status };
}

// const rows = [
//   createData('P-003443', 'Try Woodland', '06/10/2019','Electronic' ,247.75,'INV000234','Processed'),
//   createData('P-027442', 'Try Woodland', '05/29/2019','Electronic' ,329.25,'INV000087' ,'Processed'),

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
            }} >Reference Number</TableCell>

            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }} >Account Name</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Payment Date&nbsp;</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Type&nbsp;</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Amount&nbsp;</TableCell>
            <TableCell align="left" style={{
              fontWeight: 600, color: '#000000',
              fontSize: '12px'
            }}>Paid Invoices&nbsp;</TableCell>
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
              }} component="th" scope="row"> {row.paymentNumber}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.accountName}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.paymentDate}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.type}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.amount}</TableCell>
              <TableCell style={{
                fontWeight: 400, color: '#000000',
                fontSize: '12px'
              }} align="left">{row.invoiceNumber}</TableCell>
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
