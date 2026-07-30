 const canvas = document.getElementById('cylinder');
        const ctx = canvas.getContext('2d');
        const spinBtn = document.getElementById('spin');
        const triggerBtn = document.getElementById('trigger');
        const statusEl = document.getElementById('status');
        const blood = document.getElementById('blood');
        const roundEl = document.getElementById('round');
        const streakEl = document.getElementById('streak');
        const highEl = document.getElementById('high');
        
        let angle = 0;
        let velocity = 0;
        let isSpinning = false;
        let bulletPos = 0;
        let currentChamber = 0;
        let round = 1;
        let streak = 0;
        let highScore = localStorage.getItem('rrHigh') || 0;
        highEl.textContent = highScore;
        
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        function playSound(type) {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();
            
            if (type === 'bang') {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(80, audioCtx.currentTime);
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(800, audioCtx.currentTime);
                gain.gain.setValueAtTime(1.2, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
            } else {
                // dry click
                osc.type = 'square';
                osc.frequency.setValueAtTime(180, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
            }
            
            osc.connect(filter).connect(gain).connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + (type === 'bang' ? 1 : 0.3));
        }
        
        function drawCylinder() {
            ctx.clearRect(0, 0, 420, 420);
            ctx.save();
            ctx.translate(210, 210);
            ctx.rotate(angle);
            
            // Main body
            const grad = ctx.createRadialGradient(-40, -40, 80, 30, 30, 190);
            grad.addColorStop(0, '#444');
            grad.addColorStop(1, '#111');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, 175, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#666';
            ctx.lineWidth = 28;
            ctx.stroke();
            
            // Chambers
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI * 2) / 6;
                const x = Math.cos(a) * 92;
                const y = Math.sin(a) * 92;
                
                ctx.fillStyle = '#0a0a0a';
                ctx.beginPath();
                ctx.arc(x, y, 36, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.strokeStyle = '#555';
                ctx.lineWidth = 10;
                ctx.stroke();
                
                if (i === bulletPos) {
                    ctx.fillStyle = '#5c0000';
                    ctx.beginPath();
                    ctx.arc(x, y, 21, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#ddd';
                    ctx.beginPath();
                    ctx.arc(x-7, y-7, 7, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            
            // Center hub
            ctx.fillStyle = '#222';
            ctx.beginPath();
            ctx.arc(0, 0, 38, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#111';
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
            
            // Gloss
            ctx.save();
            ctx.translate(210, 210);
            ctx.rotate(angle + 0.6);
            const gloss = ctx.createLinearGradient(-180, -180, 160, 160);
            gloss.addColorStop(0, 'rgba(255,255,255,0.25)');
            gloss.addColorStop(0.4, 'rgba(255,255,255,0)');
            ctx.fillStyle = gloss;
            ctx.fillRect(-210, -210, 420, 420);
            ctx.restore();
        }
        
        function animate() {
            if (isSpinning) {
                angle += velocity;
                velocity *= 0.982;
                if (velocity < 0.006) {
                    velocity = 0;
                    isSpinning = false;
                    snapToChamber();
                }
            }
            drawCylinder();
            requestAnimationFrame(animate);
        }
        
        function snapToChamber() {
            const step = Math.PI * 2 / 6;
            angle = Math.round(angle / step) * step;
            currentChamber = Math.round((angle / (Math.PI * 2)) * 6) % 6;
        }
        
        function startSpin() {
            if (isSpinning) return;
            bulletPos = Math.floor(Math.random() * 6);
            velocity = 0.48 + Math.random() * 0.22;
            isSpinning = true;
            statusEl.textContent = "SPINNING...";
            blood.style.opacity = '0';
        }
        
        function pullTrigger() {
            if (isSpinning) return;
            snapToChamber();
            
            if (currentChamber === bulletPos) {
                playSound('bang');
                statusEl.innerHTML = `<span style="color:#ff0000;font-size:2.2rem;">BANG! 💥</span>`;
                blood.style.opacity = '0.9';
                
                canvas.style.transition = 'transform 0.08s';
                canvas.style.transform = 'rotate(12deg) scale(1.05)';
                setTimeout(() => canvas.style.transform = 'rotate(-10deg)', 80);
                setTimeout(() => canvas.style.transform = '', 300);
                
                setTimeout(() => {
                    if (streak > highScore) {
                        highScore = streak;
                        localStorage.setItem('rrHigh', highScore);
                        highEl.textContent = highScore;
                    }
                    if (confirm(`GAME OVER\nYou survived ${streak} rounds.\nPlay again?`)) {
                        round = 1; streak = 0;
                        roundEl.textContent = round;
                        streakEl.textContent = streak;
                        startNewRound();
                    }
                }, 1400);
            } else {
                playSound('click');
                statusEl.textContent = "CLICK... Safe.";
                currentChamber = (currentChamber + 1) % 6;
                angle += Math.PI * 2 / 6;
                
                streak++;
                streakEl.textContent = streak;
                if (streak % 3 === 0) {
                    round++;
                    roundEl.textContent = round;
                    statusEl.textContent = `ROUND ${round} CLEARED!`;
                }
            }
        }
        
        function startNewRound() {
            statusEl.textContent = "NEW ROUND — SPIN TO START";
        }
        
        spinBtn.addEventListener('click', startSpin);
        triggerBtn.addEventListener('click', pullTrigger);
        
        document.addEventListener('keydown', e => {
            if (e.key === ' ' || e.key === 'Enter') pullTrigger();
            if (e.key.toLowerCase() === 's') startSpin();
        });
        
        // Start
        drawCylinder();
        animate();
        setTimeout(() => statusEl.textContent = "PRESS SPIN TO START", 600);