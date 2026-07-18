/**
 * Dashboard JavaScript
 * Handles all dashboard functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    'use strict';
    
    initDashboardCharts();
    initDashboardFilters();
    initDashboardRefresh();
    initDashboardExport();
});

/**
 * Initialize Dashboard Charts
 */
function initDashboardCharts() {
    // Sentiment Pie Chart
    const pieCtx = document.getElementById('sentimentPieChart');
    if (pieCtx) {
        new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: ['Positive', 'Neutral', 'Negative'],
                datasets: [{
                    data: [58, 24, 18],
                    backgroundColor: [
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#a0a0b0',
                            font: {
                                family: 'Inter',
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }

    // Department Bar Chart
    const barCtx = document.getElementById('departmentBarChart');
    if (barCtx) {
        new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: ['Engineering', 'Sales', 'Marketing', 'HR', 'Support'],
                datasets: [{
                    label: 'Sentiment Score',
                    data: [68, 45, 82, 91, 35],
                    backgroundColor: [
                        '#6366f1',
                        '#8b5cf6',
                        '#ec4899',
                        '#10b981',
                        '#ef4444'
                    ],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)'
                        },
                        ticks: {
                            color: '#a0a0b0',
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#a0a0b0'
                        }
                    }
                }
            }
        });
    }

    // Trend Line Chart
    const lineCtx = document.getElementById('trendLineChart');
    if (lineCtx) {
        new Chart(lineCtx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
                datasets: [
                    {
                        label: 'Engineering',
                        data: [72, 68, 65, 62, 58, 55],
                        borderColor: '#6366f1',
                        backgroundColor: 'transparent',
                        tension: 0.4,
                        pointBackgroundColor: '#6366f1'
                    },
                    {
                        label: 'Marketing',
                        data: [75, 78, 80, 82, 85, 88],
                        borderColor: '#10b981',
                        backgroundColor: 'transparent',
                        tension: 0.4,
                        pointBackgroundColor: '#10b981'
                    },
                    {
                        label: 'Support',
                        data: [45, 42, 38, 35, 32, 30],
                        borderColor: '#ef4444',
                        backgroundColor: 'transparent',
                        tension: 0.4,
                        pointBackgroundColor: '#ef4444'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#a0a0b0',
                            font: {
                                family: 'Inter',
                                size: 12
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)'
                        },
                        ticks: {
                            color: '#a0a0b0',
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#a0a0b0'
                        }
                    }
                }
            }
        });
    }
}

/**
 * Initialize Dashboard Filters
 */
function initDashboardFilters() {
    const filterSelects = document.querySelectorAll('.dashboard-filter');
    
    filterSelects.forEach(select => {
        select.addEventListener('change', function() {
            const filterType = this.dataset.filter;
            const filterValue = this.value;
            
            // Show loading state
            showDashboardLoading();
            
            // Fetch filtered data
            fetchDashboardData(filterType, filterValue)
                .then(data => {
                    updateDashboardCharts(data);
                    hideDashboardLoading();
                })
                .catch(error => {
                    console.error('Error fetching dashboard data:', error);
                    hideDashboardLoading();
                    showNotification('Error loading dashboard data', 'error');
                });
        });
    });
}

/**
 * Fetch Dashboard Data
 */
async function fetchDashboardData(filterType, filterValue) {
    const url = `php/api/dashboard.php?filter=${filterType}&value=${filterValue}`;
    return await ajax(url);
}

/**
 * Update Dashboard Charts
 */
function updateDashboardCharts(data) {
    // Update charts with new data
    if (window.sentimentChart) {
        window.sentimentChart.data.datasets[0].data = data.sentiment;
        window.sentimentChart.update();
    }
    
    if (window.departmentChart) {
        window.departmentChart.data.datasets[0].data = data.departments;
        window.departmentChart.update();
    }
    
    if (window.trendChart) {
        window.trendChart.data.datasets.forEach((dataset, index) => {
            dataset.data = data.trends[index];
        });
        window.trendChart.update();
    }
}

/**
 * Show Dashboard Loading
 */
function showDashboardLoading() {
    const overlay = document.createElement('div');
    overlay.className = 'dashboard-loading';
    overlay.id = 'dashboardLoading';
    overlay.innerHTML = '<div class="spinner"></div>';
    document.querySelector('.dashboard-main').appendChild(overlay);
}

/**
 * Hide Dashboard Loading
 */
function hideDashboardLoading() {
    const overlay = document.getElementById('dashboardLoading');
    if (overlay) {
        overlay.remove();
    }
}

/**
 * Initialize Dashboard Refresh
 */
function initDashboardRefresh() {
    const refreshBtn = document.getElementById('refreshDashboard');
    
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            // Rotate icon
            this.querySelector('i').style.transform = 'rotate(360deg)';
            
            // Refresh data
            fetchDashboardData('all', 'all')
                .then(data => {
                    updateDashboardCharts(data);
                    showNotification('Dashboard refreshed', 'success');
                })
                .catch(error => {
                    console.error('Error refreshing dashboard:', error);
                    showNotification('Error refreshing dashboard', 'error');
                })
                .finally(() => {
                    // Reset icon rotation
                    setTimeout(() => {
                        this.querySelector('i').style.transform = 'none';
                    }, 500);
                });
        });
    }
}

/**
 * Initialize Dashboard Export
 */
function initDashboardExport() {
    const exportBtn = document.getElementById('exportDashboard');
    
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            const format = this.dataset.format || 'csv';
            
            fetch(`php/api/export.php?format=${format}`)
                .then(response => response.blob())
                .then(blob => {
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `dashboard-export.${format}`;
                    document.body.appendChild(a);
                    a.click();
                    window.URL.revokeObjectURL(url);
                    document.body.removeChild(a);
                })
                .catch(error => {
                    console.error('Error exporting dashboard:', error);
                    showNotification('Error exporting dashboard', 'error');
                });
        });
    }
}

/**
 * Auto-refresh Dashboard
 */
let refreshInterval;

function startAutoRefresh(interval = 30000) {
    refreshInterval = setInterval(() => {
        fetchDashboardData('all', 'all')
            .then(data => {
                updateDashboardCharts(data);
            })
            .catch(error => {
                console.error('Error auto-refreshing dashboard:', error);
            });
    }, interval);
}

function stopAutoRefresh() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
}

// Start auto-refresh if enabled
if (document.querySelector('.dashboard-main')) {
    startAutoRefresh();
}