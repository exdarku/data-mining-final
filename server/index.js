const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Helper function to parse CSV
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
};

// Helper function to analyze data
const analyzeData = (data) => {
  if (data.length === 0) {
    return { error: 'No data to analyze' };
  }

  const columns = Object.keys(data[0]);
  const analysis = {
    rowCount: data.length,
    columnCount: columns.length,
    columns: {},
    missingValues: {},
    needsCleaning: false,
    cleaningRecommendations: []
  };

  // Analyze each column
  columns.forEach(col => {
    const values = data.map(row => row[col]);
    const nonEmptyValues = values.filter(v => v !== '' && v !== null && v !== undefined);
    const missingCount = values.length - nonEmptyValues.length;

    // Detect data type
    const numericValues = nonEmptyValues.filter(v => !isNaN(parseFloat(v)) && isFinite(v));
    const isNumeric = numericValues.length > nonEmptyValues.length * 0.8;

    // Calculate statistics
    let stats = {
      dataType: isNumeric ? 'numeric' : 'text',
      missingCount,
      missingPercentage: ((missingCount / values.length) * 100).toFixed(2),
      uniqueCount: new Set(nonEmptyValues).size
    };

    if (isNumeric) {
      const nums = numericValues.map(v => parseFloat(v));
      const sorted = nums.sort((a, b) => a - b);
      const sum = nums.reduce((a, b) => a + b, 0);

      stats.min = Math.min(...nums);
      stats.max = Math.max(...nums);
      stats.mean = (sum / nums.length).toFixed(2);
      stats.median = nums.length % 2 === 0
        ? ((sorted[nums.length / 2 - 1] + sorted[nums.length / 2]) / 2).toFixed(2)
        : sorted[Math.floor(nums.length / 2)].toFixed(2);
    } else {
      // For text columns, show most common values
      const frequency = {};
      nonEmptyValues.forEach(v => {
        frequency[v] = (frequency[v] || 0) + 1;
      });
      const topValues = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([value, count]) => ({ value, count }));
      stats.topValues = topValues;
    }

    analysis.columns[col] = stats;

    // Check if cleaning is needed
    if (missingCount > 0) {
      analysis.needsCleaning = true;
      analysis.cleaningRecommendations.push({
        type: 'missing_values',
        column: col,
        count: missingCount,
        suggestion: isNumeric
          ? 'Fill with mean/median or remove rows'
          : 'Fill with mode or remove rows'
      });
    }

    // Check for potential outliers in numeric columns
    if (isNumeric && numericValues.length > 0) {
      const nums = numericValues.map(v => parseFloat(v));
      const sorted = nums.sort((a, b) => a - b);
      const q1 = sorted[Math.floor(nums.length * 0.25)];
      const q3 = sorted[Math.floor(nums.length * 0.75)];
      const iqr = q3 - q1;
      const lowerBound = q1 - 1.5 * iqr;
      const upperBound = q3 + 1.5 * iqr;
      const outliers = nums.filter(n => n < lowerBound || n > upperBound);

      if (outliers.length > 0) {
        analysis.cleaningRecommendations.push({
          type: 'outliers',
          column: col,
          count: outliers.length,
          suggestion: 'Review and potentially remove outliers'
        });
      }
    }
  });

  return analysis;
};

// Helper function to clean data
const cleanData = (data, options) => {
  let cleanedData = [...data];
  const changes = [];

  // Handle missing values
  if (options.fillMissingValues) {
    const columns = Object.keys(cleanedData[0]);
    columns.forEach(col => {
      const values = cleanedData.map(row => row[col]);
      const nonEmptyValues = values.filter(v => v !== '' && v !== null && v !== undefined);

      // Check if numeric
      const numericValues = nonEmptyValues.filter(v => !isNaN(parseFloat(v)) && isFinite(v));
      const isNumeric = numericValues.length > nonEmptyValues.length * 0.8;

      if (isNumeric && options.numericStrategy) {
        const nums = numericValues.map(v => parseFloat(v));
        let fillValue;

        if (options.numericStrategy === 'mean') {
          fillValue = (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2);
        } else if (options.numericStrategy === 'median') {
          const sorted = nums.sort((a, b) => a - b);
          fillValue = nums.length % 2 === 0
            ? ((sorted[nums.length / 2 - 1] + sorted[nums.length / 2]) / 2).toFixed(2)
            : sorted[Math.floor(nums.length / 2)].toFixed(2);
        } else if (options.numericStrategy === 'zero') {
          fillValue = '0';
        }

        let filledCount = 0;
        cleanedData = cleanedData.map(row => {
          if (!row[col] || row[col] === '') {
            filledCount++;
            return { ...row, [col]: fillValue };
          }
          return row;
        });

        if (filledCount > 0) {
          changes.push({
            type: 'fill_missing',
            column: col,
            count: filledCount,
            method: options.numericStrategy
          });
        }
      } else if (!isNumeric && options.textStrategy === 'mode') {
        // Fill with most common value
        const frequency = {};
        nonEmptyValues.forEach(v => {
          frequency[v] = (frequency[v] || 0) + 1;
        });
        const mode = Object.entries(frequency).sort((a, b) => b[1] - a[1])[0]?.[0];

        if (mode) {
          let filledCount = 0;
          cleanedData = cleanedData.map(row => {
            if (!row[col] || row[col] === '') {
              filledCount++;
              return { ...row, [col]: mode };
            }
            return row;
          });

          if (filledCount > 0) {
            changes.push({
              type: 'fill_missing',
              column: col,
              count: filledCount,
              method: 'mode'
            });
          }
        }
      }
    });
  }

  // Remove rows with missing values
  if (options.removeMissingRows) {
    const originalLength = cleanedData.length;
    cleanedData = cleanedData.filter(row => {
      return Object.values(row).every(v => v !== '' && v !== null && v !== undefined);
    });
    const removedCount = originalLength - cleanedData.length;
    if (removedCount > 0) {
      changes.push({
        type: 'remove_rows',
        count: removedCount,
        reason: 'missing values'
      });
    }
  }

  // Remove outliers
  if (options.removeOutliers) {
    const columns = Object.keys(cleanedData[0]);
    columns.forEach(col => {
      const values = cleanedData.map(row => row[col]);
      const numericValues = values.filter(v => !isNaN(parseFloat(v)) && isFinite(v));
      const isNumeric = numericValues.length > values.length * 0.8;

      if (isNumeric) {
        const nums = numericValues.map(v => parseFloat(v));
        const sorted = nums.sort((a, b) => a - b);
        const q1 = sorted[Math.floor(nums.length * 0.25)];
        const q3 = sorted[Math.floor(nums.length * 0.75)];
        const iqr = q3 - q1;
        const lowerBound = q1 - 1.5 * iqr;
        const upperBound = q3 + 1.5 * iqr;

        const originalLength = cleanedData.length;
        cleanedData = cleanedData.filter(row => {
          const value = parseFloat(row[col]);
          return isNaN(value) || (value >= lowerBound && value <= upperBound);
        });
        const removedCount = originalLength - cleanedData.length;

        if (removedCount > 0) {
          changes.push({
            type: 'remove_outliers',
            column: col,
            count: removedCount
          });
        }
      }
    });
  }

  return { data: cleanedData, changes };
};

// Routes

// Upload and analyze CSV
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const data = await parseCSV(req.file.path);
    const analysis = analyzeData(data);

    res.json({
      filename: req.file.originalname,
      filepath: req.file.path,
      data: data.slice(0, 100), // Send first 100 rows for preview
      totalRows: data.length,
      analysis
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process file' });
  }
});

// Get full data
app.post('/api/data/full', async (req, res) => {
  try {
    const { filepath } = req.body;
    if (!filepath || !fs.existsSync(filepath)) {
      return res.status(400).json({ error: 'Invalid file path' });
    }

    const data = await parseCSV(filepath);
    res.json({ data });
  } catch (error) {
    console.error('Data retrieval error:', error);
    res.status(500).json({ error: 'Failed to retrieve data' });
  }
});

// Clean data
app.post('/api/clean', async (req, res) => {
  try {
    const { filepath, options } = req.body;

    if (!filepath || !fs.existsSync(filepath)) {
      return res.status(400).json({ error: 'Invalid file path' });
    }

    const data = await parseCSV(filepath);
    const { data: cleanedData, changes } = cleanData(data, options);
    const analysis = analyzeData(cleanedData);

    // Save cleaned data to new file
    const cleanedFilePath = filepath.replace('.csv', '-cleaned.csv');
    const columns = Object.keys(cleanedData[0]);
    const csvContent = [
      columns.join(','),
      ...cleanedData.map(row => columns.map(col => `"${row[col]}"`).join(','))
    ].join('\n');

    fs.writeFileSync(cleanedFilePath, csvContent);

    res.json({
      data: cleanedData.slice(0, 100),
      totalRows: cleanedData.length,
      analysis,
      changes,
      cleanedFilePath
    });
  } catch (error) {
    console.error('Cleaning error:', error);
    res.status(500).json({ error: 'Failed to clean data' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
