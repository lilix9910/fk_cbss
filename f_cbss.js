// WakeUp and Gc v0.01
(function() {
    // --- 配置区 ---
    var aliveCycle = 20;   // 20分钟模拟一次活跃
    var gcCycle = 49;      // 60分钟清理一次内存
    var totalElapsed = 0;  // 已完成的完整周期分钟数
    var leftMinutes = aliveCycle;
    var isFirstRun = true;

    // 清理旧定时器，防止叠加卡顿
    for (var i = 1; i < 1000; i++) window.clearInterval(i);

    // 1. 隐藏浮动控件
    // function performHide() {
    //     var selectors = [
    //         '.dashboardBtn_Doscf1',
    //         '.custServerAssistantBtnBg_XfxhM2',
    //         '.autoDispatchBtnContent_5225NP'
    //     ];
    //     selectors.forEach(function(s) {
    //         var el = document.querySelector(s);
    //         if (el) {
    //             el.style.display = 'none';
    //             console.log('已隐藏控件: ' + s);
    //         }
    //     });
    // }

    // 2. 水印隐藏逻辑
    function hideWatermark() {
        try {
            var allDivs = document.querySelectorAll('div, canvas');
            for (var i = 0; i < allDivs.length; i++) {
                var node = allDivs[i];
                // 增加特征判断：z-index 高且带有特定的 gray 参数特征（可选）
                if (window.getComputedStyle(node).zIndex > 500) {
                    node.style.opacity = '0'; 
                    node.style.pointerEvents = 'none';
                }
            }
            

            // 穿透 iframe
            var frames = document.querySelectorAll('iframe');
            for (var j = 0; j < frames.length; j++) {
                try {
                    var innerDivs = frames[j].contentDocument.querySelectorAll('div, canvas');
                    innerDivs.forEach(function(n) {
                        if (window.getComputedStyle(n).zIndex > 500) {
                            n.style.opacity = '0';
                            n.style.pointerEvents = 'none';
                        }
                    });
                } catch(e) {} 
            }
        } catch(e) {}
    }

    // 3. 核心维护逻辑
    function runMaintenance() {
        try {
            console.log("--- 维护开始 [" + new Date().toLocaleTimeString() + "] ---");
            var frames = document.querySelectorAll('iframe');
            
            // A. 异步内存清理 (跳过首次运行，仅在 gcCycle 整点执行)
            if (!isFirstRun && totalElapsed > 0 && totalElapsed % gcCycle === 0) {
                console.log("【安全清理】执行 60min 周期 GC...");
                
                // 主窗口清理
                setTimeout(function() {
                    if (window.CollectGarbage) {
                        window.CollectGarbage();
                        console.log("-> 主窗口 GC 完成");
                    }
                }, 100);

                // iframe 分段清理 (每 2 秒一个)
                for (var j = 0; j < frames.length; j++) {
                    (function(idx) {
                        setTimeout(function() {
                            try {
                                if (frames[idx].contentWindow && frames[idx].contentWindow.CollectGarbage) {
                                    frames[idx].contentWindow.CollectGarbage();
                                    console.log("-> Frame[" + idx + "] GC 完成");
                                }
                            } catch(e) {}
                        }, 2000 * (idx + 1));
                    })(j);
                }
            }

            // B. 水印处理
            hideWatermark();

            // C. 模拟活跃 (MouseMove)
            var target = document.body;
            if (frames.length > 0) {
                try {
                    target = frames[frames.length - 1].contentDocument.body;
                } catch(e) { target = document.body; }
            }

            var x = Math.floor(Math.random() * 100);
            var y = Math.floor(Math.random() * 100);
            var ev = document.createEvent('MouseEvent');
            ev.initMouseEvent('mousemove', true, true, window, 0, 0, 0, x, y, false, false, false, false, 0, null);
            target.dispatchEvent(ev);
            console.log("【在线维持】信号已发送");

            // D. 状态步进
            if (isFirstRun) {
                isFirstRun = false;
            } else {
                totalElapsed += aliveCycle;
            }

        } catch (err) {
            console.log("维护异常: " + err.message);
        }
    }

    // 4. 定时器：每分钟更新状态
    setInterval(function() {
        leftMinutes -= 1;
        if (leftMinutes <= 0) {
            runMaintenance();
            leftMinutes = aliveCycle;
        }

        // 精确倒计时逻辑
        var currentOffset = (aliveCycle - leftMinutes);
        var totalNow = totalElapsed + currentOffset;
        var realNextGC = gcCycle - (totalNow % gcCycle);
        
        // 修正显示：如果恰好在整点，显示为 0 或周期值
        var displayGC = (realNextGC === gcCycle && leftMinutes !== aliveCycle) ? 0 : realNextGC;

        var timeStr = new Date().toLocaleTimeString();
        document.title = "【Up:" + leftMinutes + "|GC:" + displayGC + "】" + timeStr;
    }, 60000);

    // 立即启动
    hideWatermark();
    // performHide();
    document.title = "【已启动】" + new Date().toLocaleTimeString();
})();
