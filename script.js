// Get DOM elements
const widthInput = document.getElementById('width');
const widthSlider = document.getElementById('widthSlider');
const angleInput = document.getElementById('angle');
const angleSlider = document.getElementById('angleSlider');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const totalWidthDisplay = document.getElementById('totalWidth');
const depthDisplay = document.getElementById('depth');
const viewingDistanceDisplay = document.getElementById('viewingDistance');

// Sync number inputs with sliders
widthInput.addEventListener('input', (e) => {
    widthSlider.value = e.target.value;
    update();
});

widthSlider.addEventListener('input', (e) => {
    widthInput.value = e.target.value;
    update();
});

angleInput.addEventListener('input', (e) => {
    angleSlider.value = e.target.value;
    update();
});

angleSlider.addEventListener('input', (e) => {
    angleInput.value = e.target.value;
    update();
});

// Calculate dimensions
function calculateDimensions(width, angleDegrees) {
    const angleRadians = (angleDegrees * Math.PI) / 180;
    const totalWidth = width + 2 * width * Math.cos(angleRadians);
    const depth = width * Math.sin(angleRadians);
    
    return {
        totalWidth: totalWidth,
        depth: depth,
        angleRadians: angleRadians
    };
}

// Draw the visualization
function drawVisualization(width, angleDegrees) {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const dimensions = calculateDimensions(width, angleDegrees);
    const { totalWidth, depth, angleRadians } = dimensions;
    
    // Variable to store the viewing distance in cm
    let calculatedViewingDistance = 0;
    
    // Calculate scale to fit everything in canvas with padding
    const padding = 60;
    const availableWidth = canvas.width - 2 * padding;
    const availableHeight = canvas.height - 2 * padding;
    
    // Scale factor (cm to pixels)
    const scaleX = availableWidth / Math.max(totalWidth, width);
    const scaleY = availableHeight / Math.max(depth * 2, width * 0.3); // Use depth * 2 for vertical space
    const scale = Math.min(scaleX, scaleY);
    
    // Monitor dimensions in pixels
    const monitorWidth = width * scale;
    const monitorHeight = width * 0.15 * scale; // Monitor "thickness" from top view
    
    // Center point - moved higher up to accommodate viewing point below
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 3; // Changed from / 2 to / 3 to move monitors up
    
    // Draw guide lines and labels
    ctx.save();
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    
    // Horizontal center line
    ctx.beginPath();
    ctx.moveTo(padding, centerY);
    ctx.lineTo(canvas.width - padding, centerY);
    ctx.stroke();
    
    ctx.restore();
    
    // Draw center monitor (horizontal, blue)
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.fillStyle = '#4A90E2';
    ctx.strokeStyle = '#2E5C8A';
    ctx.lineWidth = 2;
    
    ctx.fillRect(-monitorWidth / 2, -monitorHeight / 2, monitorWidth, monitorHeight);
    ctx.strokeRect(-monitorWidth / 2, -monitorHeight / 2, monitorWidth, monitorHeight);
    
    // Label
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CENTER', 0, 0);
    
    ctx.restore();
    
    // Draw left monitor (rotated, gray)
    if (angleDegrees > 0) {
        ctx.save();
        // Rotate from the front-right corner of the left monitor (where it meets center)
        ctx.translate(centerX - monitorWidth / 2, centerY + monitorHeight / 2);
        ctx.rotate(-angleRadians);
        
        ctx.fillStyle = '#888';
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 2;
        
        ctx.fillRect(-monitorWidth, -monitorHeight, monitorWidth, monitorHeight);
        ctx.strokeRect(-monitorWidth, -monitorHeight, monitorWidth, monitorHeight);
        
        // Label
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LEFT', -monitorWidth / 2, -monitorHeight / 2);
        
        ctx.restore();
        
        // Draw angle arc for left monitor
        ctx.save();
        ctx.translate(centerX - monitorWidth / 2, centerY + monitorHeight / 2);
        ctx.strokeStyle = '#E74C3C';
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        
        const arcRadius = 40;
        ctx.beginPath();
        ctx.arc(0, 0, arcRadius, Math.PI, Math.PI - angleRadians, true);
        ctx.stroke();
        
        // Angle label
        ctx.fillStyle = '#E74C3C';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        const labelAngle = Math.PI - angleRadians / 2;
        const labelX = Math.cos(labelAngle) * (arcRadius + 15);
        const labelY = Math.sin(labelAngle) * (arcRadius + 15);
        ctx.fillText(angleDegrees + '°', labelX, labelY);
        
        ctx.restore();
    }
    
    // Draw right monitor (rotated, gray)
    if (angleDegrees > 0) {
        ctx.save();
        // Rotate from the front-left corner of the right monitor (where it meets center)
        ctx.translate(centerX + monitorWidth / 2, centerY + monitorHeight / 2);
        ctx.rotate(angleRadians);
        
        ctx.fillStyle = '#888';
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 2;
        
        ctx.fillRect(0, -monitorHeight, monitorWidth, monitorHeight);
        ctx.strokeRect(0, -monitorHeight, monitorWidth, monitorHeight);
        
        // Label
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RIGHT', monitorWidth / 2, -monitorHeight / 2);
        
        ctx.restore();
        
        // Draw angle arc for right monitor
        ctx.save();
        ctx.translate(centerX + monitorWidth / 2, centerY + monitorHeight / 2);
        ctx.strokeStyle = '#E74C3C';
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        
        const arcRadius = 40;
        ctx.beginPath();
        ctx.arc(0, 0, arcRadius, 0, angleRadians, false);
        ctx.stroke();
        
        // Angle label
        ctx.fillStyle = '#E74C3C';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        const labelAngle = angleRadians / 2;
        const labelX = Math.cos(labelAngle) * (arcRadius + 15);
        const labelY = Math.sin(labelAngle) * (arcRadius + 15);
        ctx.fillText(angleDegrees + '°', labelX, labelY);
        
        ctx.restore();
    }
    
    // Draw viewing angle lines (perpendicular from center of each monitor)
    if (angleDegrees > 0) {
        // Center monitor front edge center
        const centerMonitorFrontX = centerX;
        const centerMonitorFrontY = centerY + monitorHeight / 2;
        
        // Left monitor
        const leftPivotX = centerX - monitorWidth / 2;
        const leftPivotY = centerY + monitorHeight / 2;
        // Geometric center of left monitor
        const leftMonitorCenterX = leftPivotX - (monitorWidth / 2) * Math.cos(angleRadians) + (monitorHeight / 2) * Math.sin(angleRadians);
        const leftMonitorCenterY = leftPivotY + (monitorWidth / 2) * Math.sin(angleRadians) + (monitorHeight / 2) * Math.cos(angleRadians);
        // Front edge center: from geometric center, move toward viewer (perpendicular to monitor, pointing down)
        // For left monitor rotated by -angleRadians, perpendicular outward is at angle (PI/2 - angleRadians)
        // But we want to move from CENTER to FRONT, which is NEGATIVE of the outward direction
        const leftMonitorFrontX = leftMonitorCenterX - (monitorHeight / 2) * Math.cos(Math.PI / 2 - angleRadians);
        const leftMonitorFrontY = leftMonitorCenterY - (monitorHeight / 2) * Math.sin(Math.PI / 2 - angleRadians);
        
        // Right monitor
        const rightPivotX = centerX + monitorWidth / 2;
        const rightPivotY = centerY + monitorHeight / 2;
        // Geometric center of right monitor
        const rightMonitorCenterX = rightPivotX + (monitorWidth / 2) * Math.cos(angleRadians) - (monitorHeight / 2) * Math.sin(angleRadians);
        const rightMonitorCenterY = rightPivotY + (monitorWidth / 2) * Math.sin(angleRadians) + (monitorHeight / 2) * Math.cos(angleRadians);
        // Front edge center: from geometric center, move toward viewer (perpendicular to monitor, pointing down)
        // For right monitor rotated by angleRadians, perpendicular outward is at angle (PI/2 + angleRadians)
        // But we want to move from CENTER to FRONT, which is NEGATIVE of the outward direction
        const rightMonitorFrontX = rightMonitorCenterX - (monitorHeight / 2) * Math.cos(Math.PI / 2 + angleRadians);
        const rightMonitorFrontY = rightMonitorCenterY - (monitorHeight / 2) * Math.sin(Math.PI / 2 + angleRadians);
        
        // Calculate perpendicular angles
        const leftPerpAngle = Math.PI / 2 - angleRadians;
        const rightPerpAngle = Math.PI / 2 + angleRadians;
        
        // Find intersection of perpendiculars
        const viewingPointX = centerX;
        const viewingPointY = leftMonitorFrontY + Math.tan(leftPerpAngle) * (centerX - leftMonitorFrontX);
        
        ctx.save();
        ctx.strokeStyle = '#27AE60';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 4]);
        
        // Center monitor - perpendicular from front edge to viewing point
        ctx.beginPath();
        ctx.moveTo(centerMonitorFrontX, centerMonitorFrontY);
        ctx.lineTo(viewingPointX, viewingPointY);
        ctx.stroke();
        
        // Left monitor - perpendicular line from front edge to viewing point
        ctx.beginPath();
        ctx.moveTo(leftMonitorFrontX, leftMonitorFrontY);
        ctx.lineTo(viewingPointX, viewingPointY);
        ctx.stroke();
        
        // Right monitor - perpendicular line from front edge to viewing point
        ctx.beginPath();
        ctx.moveTo(rightMonitorFrontX, rightMonitorFrontY);
        ctx.lineTo(viewingPointX, viewingPointY);
        ctx.stroke();
        
        ctx.restore();
        
        // Draw the optimal viewing point
        ctx.save();
        ctx.fillStyle = '#27AE60';
        ctx.strokeStyle = '#1E8449';
        ctx.lineWidth = 2;
        
        // Draw a circle at the viewing point
        ctx.beginPath();
        ctx.arc(viewingPointX, viewingPointY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Draw crosshair
        ctx.setLineDash([]);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        const crossSize = 5;
        ctx.beginPath();
        ctx.moveTo(viewingPointX - crossSize, viewingPointY);
        ctx.lineTo(viewingPointX + crossSize, viewingPointY);
        ctx.moveTo(viewingPointX, viewingPointY - crossSize);
        ctx.lineTo(viewingPointX, viewingPointY + crossSize);
        ctx.stroke();
        
        // Label for viewing point
        const viewingDistance = viewingPointY - centerMonitorFrontY;
        calculatedViewingDistance = viewingDistance / scale; // Store for return
        ctx.fillStyle = '#27AE60';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Optimal Viewing Point', viewingPointX, viewingPointY + 25);
        ctx.font = '11px sans-serif';
        ctx.fillText(`Distance: ${calculatedViewingDistance.toFixed(1)} cm`, viewingPointX, viewingPointY + 40);
        
        ctx.restore();
    }
    
    // Draw dimension arrows (total width)
    if (angleDegrees > 0) {
        // Calculate the outer edges of the side monitors at their front-facing edges
        // Left monitor: pivot point minus monitor width along its rotated direction
        const leftPivotX = centerX - monitorWidth / 2;
        const leftOuterEdgeX = leftPivotX - monitorWidth * Math.cos(angleRadians);
        
        // Right monitor: pivot point plus monitor width along its rotated direction  
        const rightPivotX = centerX + monitorWidth / 2;
        const rightOuterEdgeX = rightPivotX + monitorWidth * Math.cos(angleRadians);
        
        const arrowY = canvas.height - padding + 30;
        
        ctx.save();
        ctx.strokeStyle = '#333';
        ctx.fillStyle = '#333';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([]);
        
        // Arrow line
        ctx.beginPath();
        ctx.moveTo(leftOuterEdgeX, arrowY);
        ctx.lineTo(rightOuterEdgeX, arrowY);
        ctx.stroke();
        
        // Arrow heads
        const arrowSize = 8;
        // Left arrow
        ctx.beginPath();
        ctx.moveTo(leftOuterEdgeX, arrowY);
        ctx.lineTo(leftOuterEdgeX + arrowSize, arrowY - arrowSize / 2);
        ctx.lineTo(leftOuterEdgeX + arrowSize, arrowY + arrowSize / 2);
        ctx.closePath();
        ctx.fill();
        
        // Right arrow
        ctx.beginPath();
        ctx.moveTo(rightOuterEdgeX, arrowY);
        ctx.lineTo(rightOuterEdgeX - arrowSize, arrowY - arrowSize / 2);
        ctx.lineTo(rightOuterEdgeX - arrowSize, arrowY + arrowSize / 2);
        ctx.closePath();
        ctx.fill();
        
        // Width label
        ctx.fillStyle = '#333';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Total: ${totalWidth.toFixed(1)} cm`, centerX, arrowY + 15);
        
        ctx.restore();
    }
    
    // Draw depth arrow
    if (angleDegrees > 0 && depth > 0) {
        // Calculate the back corner of the left monitor (furthest point back)
        const leftPivotX = centerX - monitorWidth / 2;
        const leftPivotY = centerY + monitorHeight / 2;
        const leftBackX = leftPivotX - monitorWidth * Math.cos(angleRadians);
        const leftBackY = leftPivotY + monitorWidth * Math.sin(angleRadians);
        
        // Position the depth arrow to the left of the setup
        const depthLineX = leftBackX - 40;
        
        // Top of arrow: at the back edge Y position
        const topY = leftBackY;
        // Bottom of arrow: at the front edge (pivot line)
        const bottomY = centerY + monitorHeight / 2;
        
        ctx.save();
        ctx.strokeStyle = '#333';
        ctx.fillStyle = '#333';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([]);
        
        // Arrow line
        ctx.beginPath();
        ctx.moveTo(depthLineX, bottomY);
        ctx.lineTo(depthLineX, topY);
        ctx.stroke();
        
        // Arrow heads
        const arrowSize = 8;
        // Top arrow
        ctx.beginPath();
        ctx.moveTo(depthLineX, topY);
        ctx.lineTo(depthLineX - arrowSize / 2, topY + arrowSize);
        ctx.lineTo(depthLineX + arrowSize / 2, topY + arrowSize);
        ctx.closePath();
        ctx.fill();
        
        // Bottom arrow
        ctx.beginPath();
        ctx.moveTo(depthLineX, bottomY);
        ctx.lineTo(depthLineX - arrowSize / 2, bottomY - arrowSize);
        ctx.lineTo(depthLineX + arrowSize / 2, bottomY - arrowSize);
        ctx.closePath();
        ctx.fill();
        
        // Depth label
        ctx.save();
        ctx.translate(depthLineX - 15, (bottomY + topY) / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#333';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Depth: ${depth.toFixed(1)} cm`, 0, 0);
        ctx.restore();
        
        ctx.restore();
    }
    
    // Return the calculated viewing distance
    return calculatedViewingDistance;
}

// Update display and visualization
function update() {
    const width = parseFloat(widthInput.value);
    const angle = parseFloat(angleInput.value);
    
    const dimensions = calculateDimensions(width, angle);
    
    // Update text displays
    totalWidthDisplay.textContent = dimensions.totalWidth.toFixed(1) + ' cm';
    depthDisplay.textContent = dimensions.depth.toFixed(1) + ' cm';
    
    // Draw visualization and get the viewing distance
    const viewingDistanceValue = drawVisualization(width, angle);
    viewingDistanceDisplay.textContent = viewingDistanceValue.toFixed(1) + ' cm';
}

// Initial render
update();
