# CSV Data Visualizer

A modern, dark-themed web application for uploading, analyzing, cleaning, and visualizing CSV data. Built with React and Express, featuring a minimalist UI inspired by shadcn/ui design principles.

![Dark Mode](https://img.shields.io/badge/theme-dark%20mode-black)
![React](https://img.shields.io/badge/react-19.1.1-blue)
![Express](https://img.shields.io/badge/express-5.1.0-green)

## Features

### 📤 File Upload
- Drag-and-drop CSV file upload
- Real-time file processing and validation
- Support for large CSV files

### 📊 Data Preview
- Interactive table view with pagination
- Sortable columns
- Row-by-row navigation
- Displays total rows and columns

### 📈 Statistical Analysis
- Automatic data type detection (numeric/text)
- Comprehensive statistics for each column:
  - **Numeric columns**: Min, Max, Mean, Median
  - **Text columns**: Top values and frequency
- Missing values detection and reporting
- Outlier detection using IQR method
- Visual summary cards

### 🧹 Data Cleaning
- **Missing Values Handling**:
  - Fill with mean/median/zero for numeric columns
  - Fill with mode for text columns
  - Option to remove rows with missing values
- **Outlier Removal**: Automatic outlier detection and removal using 1.5 × IQR method
- User confirmation before applying changes
- Detailed change log after cleaning
- Creates cleaned dataset without modifying original

### 📉 Data Visualization
- Multiple chart types:
  - **Bar Chart**: Compare values across categories
  - **Line Chart**: Show trends over time
  - **Pie Chart**: Display proportions
  - **Scatter Plot**: Explore correlations
- Interactive chart controls
- Select X and Y axes dynamically
- Multiple column selection for comparison
- Responsive charts with tooltips

## Technology Stack

### Frontend
- **React 19.1.1** - UI framework
- **Recharts 3.3.0** - Data visualization
- **Axios 1.13.1** - HTTP client
- **React Dropzone 14.3.8** - File upload
- **Vite 7.1.7** - Build tool

### Backend
- **Express 5.1.0** - Web framework
- **Multer 2.0.2** - File upload handling
- **CSV Parser 3.2.0** - CSV file parsing
- **CORS 2.8.5** - Cross-origin resource sharing

### Design
- **Dark mode** inspired by shadcn/ui
- **Inter font** for clean typography
- **HSL color system** for consistent theming
- **Responsive design** for mobile and desktop

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or pnpm

### Setup

1. **Clone the repository**
```bash
cd "Data Mining"
```

2. **Install server dependencies**
```bash
cd server
npm install
```

3. **Install client dependencies**
```bash
cd ../client
pnpm install
# or
npm install
```

## Running the Application

### Start the Backend Server
```bash
cd server
npm start
# Server will run on http://localhost:3001
```

### Start the Frontend Development Server
```bash
cd client
pnpm dev
# or
npm run dev
# Client will run on http://localhost:5173
```

### Access the Application
Open your browser and navigate to: `http://localhost:5173`

## Project Structure

```
Data Mining/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── FileUpload.jsx
│   │   │   ├── DataPreview.jsx
│   │   │   ├── DataStatistics.jsx
│   │   │   ├── DataCleaning.jsx
│   │   │   ├── DataVisualization.jsx
│   │   │   └── *.css     # Component styles
│   │   ├── App.jsx       # Main app component
│   │   ├── App.css       # App styles
│   │   ├── index.css     # Global styles & theme
│   │   └── main.jsx      # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── server/                # Backend Express server
│   ├── index.js          # Main server file
│   ├── uploads/          # Temporary file storage
│   ├── package.json
│   └── data.csv          # Sample data
│
└── README.md
```

## API Endpoints

### POST `/api/upload`
Upload and analyze a CSV file.

**Request:**
- `Content-Type: multipart/form-data`
- `file`: CSV file

**Response:**
```json
{
  "filename": "data.csv",
  "filepath": "/path/to/file",
  "data": [...],
  "totalRows": 1000,
  "analysis": {
    "rowCount": 1000,
    "columnCount": 10,
    "columns": {...},
    "needsCleaning": true,
    "cleaningRecommendations": [...]
  }
}
```

### POST `/api/data/full`
Get complete dataset from a previously uploaded file.

**Request:**
```json
{
  "filepath": "/path/to/file"
}
```

### POST `/api/clean`
Clean data with specified options.

**Request:**
```json
{
  "filepath": "/path/to/file",
  "options": {
    "fillMissingValues": true,
    "numericStrategy": "mean",
    "textStrategy": "mode",
    "removeMissingRows": false,
    "removeOutliers": true
  }
}
```

**Response:**
```json
{
  "data": [...],
  "totalRows": 950,
  "analysis": {...},
  "changes": [...],
  "cleanedFilePath": "/path/to/cleaned-file"
}
```

## Usage Guide

### 1. Upload Your CSV File
- Click the upload area or drag and drop your CSV file
- The file will be automatically processed and analyzed

### 2. Preview Your Data
- View your data in a paginated table
- Navigate through pages to explore all rows
- Check data types and values

### 3. Review Statistics
- See summary statistics for all columns
- Identify data quality issues
- Review cleaning recommendations

### 4. Clean Your Data (Optional)
- Select cleaning options based on recommendations
- Preview changes before applying
- Confirm cleaning operations
- Download cleaned dataset

### 5. Visualize Your Data
- Choose a chart type (Bar, Line, Pie, Scatter)
- Select X and Y axes
- Pick columns to visualize
- Interact with the chart

## Data Cleaning Options

### Fill Missing Values
- **Numeric columns**: Choose between mean, median, or zero
- **Text columns**: Fill with most common value (mode)

### Remove Rows
- Removes all rows containing any missing values
- Use when data completeness is critical

### Remove Outliers
- Uses Interquartile Range (IQR) method
- Removes values beyond 1.5 × IQR from Q1/Q3
- Applies to numeric columns only

## Color Scheme

The application uses a carefully crafted dark theme:

```css
--background: hsl(222.2 84% 4.9%)      /* Deep dark blue */
--foreground: hsl(210 40% 98%)         /* Light gray text */
--muted: hsl(217.2 32.6% 17.5%)        /* Muted backgrounds */
--border: hsl(217.2 32.6% 17.5%)       /* Subtle borders */
--primary: hsl(210 40% 98%)            /* Primary accent */
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Troubleshooting

### Port Already in Use
If port 3001 or 5173 is already in use:
- **Backend**: Change `PORT` in `server/index.js`
- **Frontend**: Change port in `vite.config.js`

### CORS Errors
Make sure the backend server is running before starting the frontend.

### File Upload Issues
- Check file size limits
- Ensure CSV format is valid
- Verify file permissions in uploads directory

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- Design inspired by [shadcn/ui](https://ui.shadcn.com/)
- Charts powered by [Recharts](https://recharts.org/)
- Built with [React](https://react.dev/) and [Express](https://expressjs.com/)

---

**Made with ❤️ for data analysis**
