import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Button,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Divider,
  CircularProgress,
  Alert
} from '@mui/material';
import Delete from '@mui/icons-material/Delete';
import CloudDownload from '@mui/icons-material/CloudDownload';
import CloudUpload from '@mui/icons-material/CloudUpload';
import Sidebar from '../reusablecomponents/sidebar';
import { useClient } from '../../context/ClientContext';
import { clientService } from '../../services/clientService';

const API_BASE_URL = 'http://localhost:8081';

const MyFiles = () => {
  const { activeClient } = useClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileList, setFileList] = useState([]);
  const userEmail = localStorage.getItem('userEmail') || 'test@zuora.com';

  // Check if file management is supported for this client
  const isFileManagementSupported = clientService.isFeatureSupported(activeClient, 'hasFileManagement');

  // If feature not supported, show message
  if (!isFileManagementSupported) {
    return (
      <Box sx={{ display: 'flex' }}>
        <Sidebar />
        <Box sx={{ flexGrow: 1, p: 3, ml: '250px' }}>
          <Alert severity="info">
            File management is not available for {activeClient === 'maxio' ? 'Maxio' : 'this client'}.
          </Alert>
        </Box>
      </Box>
    );
  }

  const fetchFiles = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/files`, {
        headers: { 'X-User-Email': userEmail }
      });
      setFileList(response.data);
    } catch (err) {
      console.error('Error fetching files:', err);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) return alert('Please select a PDF to upload.');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      await axios.post(`${API_BASE_URL}/api/files/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-User-Email': userEmail
        }
      });
      setSelectedFile(null);
      fetchFiles();
      alert('Upload successful!');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed.');
    }
  };

  const handleDownload = async (filename) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/files/${filename}`, {
        responseType: 'blob',
        headers: { 'X-User-Email': userEmail }
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Failed to download file.');
    }
  };

  const handleDelete = async (filename) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/files/${filename}`, {
        headers: { 'X-User-Email': userEmail }
      });
      fetchFiles();
      alert('File deleted successfully!');
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete file.');
    }
  };

  return (
    <div style={{ backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <div style={{ display: 'flex', paddingTop: '72px' }}>
        <div className="col-sm-3" style={{ paddingTop: '72px' }}>
          <Sidebar color={'My Files'} />
        </div>
        <div
          className="col-sm-9"
          style={{
            marginTop: '10px',
            marginRight: '40px',
            marginLeft: '240px',
            width: '100%',
          }}
        >
          <Box p={3}>
            <Typography variant="h4" gutterBottom>
              📁 My Files
            </Typography>

            {/* Upload Section */}
            <Paper elevation={3} style={{ padding: 20, borderRadius: 12, marginBottom: 30 }}>
              <Typography variant="h6" gutterBottom>
                Upload a PDF
              </Typography>
              <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                <input
                  accept=".pdf"
                  type="file"
                  style={{ display: 'none' }}
                  id="upload-input"
                  onChange={handleFileChange}
                />
                <label htmlFor="upload-input">
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<CloudUpload />}
                    component="span"
                  >
                    Select PDF
                  </Button>
                </label>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={handleUpload}
                  disabled={!selectedFile}
                >
                  Upload
                </Button>
              </Box>
              {selectedFile && (
                <Box mt={2}>
                  <Typography variant="body2">
                    Selected file: <strong>{selectedFile.name}</strong>
                  </Typography>
                </Box>
              )}
            </Paper>

            {/* Uploaded Files */}
            <Typography variant="h5" gutterBottom>
              Uploaded PDFs
            </Typography>
            <Paper elevation={3} style={{ borderRadius: 12 }}>
              <List>
                {fileList.length === 0 && (
                  <ListItem>
                    <ListItemText primary="No files uploaded yet." />
                  </ListItem>
                )}
                {fileList.map((filename, index) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemText
                        primary={filename}
                        secondary="PDF File"
                      />
                      <ListItemSecondaryAction>
                        <IconButton edge="end" onClick={() => handleDownload(filename)} color="primary">
                          <CloudDownload />
                        </IconButton>
                        <IconButton edge="end" onClick={() => handleDelete(filename)} color="secondary">
                          <Delete />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < fileList.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          </Box>
        </div>
      </div>
    </div>
  );
};

export default MyFiles;
