import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";

export default function App() {
  // 랜덤 효과 타입 선택 (페이지 로드 시)
  const [effectType] = useState(() =>
    Math.random() > 0.5 ? "shrink" : "shoot",
  );
  const [showResult, setShowResult] = useState(false);
  const [noButtonState, setNoButtonState] = useState<
    "normal" | "animating" | "hidden"
  >("normal");
  const [noButtonPosition, setNoButtonPosition] = useState({
    x: 0,
    y: 0,
  });
  const [showGun, setShowGun] = useState(false);
  const [shootAnimation, setShootAnimation] = useState(false);
  const [goneAnimation, setGoneAnimation] = useState(false);
  const [btnDeadAnimation, setbtnDeadAnimation] =
    useState(false);
  const handleOkClick = () => {
    setShowResult(true);

    const duration = 3 * 1000; // 3초 동안 발사
    const animationEnd = Date.now() + duration;
    const defaults = {
      startVelocity: 30,
      spread: 360,
      ticks: 60,
      zIndex: 0,
    };

    const randomInRange = (min, max) =>
      Math.random() * (max - min) + min;

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      // 왼쪽에서 발사
      confetti({
        ...defaults,
        particleCount,
        origin: {
          x: randomInRange(0.1, 0.3),
          y: Math.random() - 0.2,
        },
      });
      // 오른쪽에서 발사
      confetti({
        ...defaults,
        particleCount,
        origin: {
          x: randomInRange(0.7, 0.9),
          y: Math.random() - 0.2,
        },
      });
    }, 250);
  };

  const handleNoClick = () => {
    if (noButtonState === "animating") return;

    setNoButtonState("animating");

    if (effectType === "shrink") {
      // 효과 1: 랜덤 위치로 이동 (크기 변경 없음)
      const newX =
        (Math.random() - 0.5) * (window.innerWidth * 0.5);
      const newY =
        (Math.random() - 0.5) * (window.innerHeight * 0.5);

      setNoButtonPosition({ x: newX, y: newY });

      setTimeout(() => {
        setNoButtonState("normal");
      }, 600);
    } else {
      // 1. 총 이모지 등장
      setShowGun(true);

      setTimeout(() => {
        // 2. 1초 뒤 발사 애니메이션 시작
        setShootAnimation(true);

        setTimeout(() => {
          // 3. 발사 0.8초 후 버튼 숨김
          setbtnDeadAnimation(true);
          // 4. 여기에 추가 딜레이! (버튼 사라지고 0.5초 뒤에 총 사라짐)
          setTimeout(() => {
            setGoneAnimation(true);
            setTimeout(() => {
              setNoButtonState("hidden");
            }, 250);
          }, 500); // 0.5초 후 총 사라짐
          //setNoButtonState("hidden");
        }, 250);
      }, 800);
    }
  };

  return (
    <div
      className="size-full flex flex-col items-center justify-center bg-[#f2a420] overflow-hidden relative"
      style={{ fontFamily: "'SeoulNotice', sans-serif" }}
    >
      {/* 텍스트와 이모지 겹침 영역 */}
      <AnimatePresence>
        {!showResult && (
          <motion.div
            className="relative flex flex-col items-center justify-center mb-16 w-full"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* 텍스트 (뒤) - 이모지보다 위에 배치 */}
            <h1
              className="text-2xl font-bold text-center px-4 relative z-0 mb-[-20px]"
              style={{
                color: "white",
                lineHeight: "1",
                fontWeight: 900,
              }}
            >
              해린쟝..
              <br />
              나랑..사귈래..?
            </h1>

            {/* 이모지 이미지 (앞) */}
            <div className="w-64 h-64 flex items-center justify-center relative z-10">
              <picture>
                <source
                  srcSet="https://fonts.gstatic.com/s/e/notoemoji/latest/1f609/512.webp"
                  type="image/webp"
                />
                <img
                  src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f609/512.gif"
                  alt="😉"
                  className="w-full h-full object-contain"
                />
              </picture>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 버튼들 */}
      <AnimatePresence>
        {!showResult && (
          <motion.div
            layout // 부모 레이아웃 애니메이션 활성화
            className="flex gap-6 mb-8 relative justify-center items-center" // justify-center 추가
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.button
              layout // 위치 이동을 추적함
              key="ok-btn" // 고유 키 필수
              onClick={handleOkClick}
              className="px-10 py-4 bg-white text-black rounded-full font-bold hover:bg-white transition-colors text-lg relative z-10"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{
                layout: {
                  type: "spring",
                  stiffness: 250,
                  damping: 25,
                }, // 이동 애니메이션 설정
              }}
            >
              좋아
            </motion.button>

            {/* 중요: mode="popLayout"을 사용하여 사라지는 요소가 레이아웃 흐름에서 즉시 빠지게 함 */}
            <AnimatePresence mode="popLayout">
              {noButtonState !== "hidden" && (
                <motion.button
                  layout // 레이아웃 변화 추적
                  key="no-btn" // 고유 키 필수
                  exit={{ opacity: 0, scale: 0.5 }}
                  onClick={handleNoClick}
                  className="px-10 py-4 bg-black text-white rounded-full font-bold hover:bg-gray-800 transition-colors text-lg relative z-10"
                  animate={{
                    x: noButtonPosition.x,
                    y: noButtonPosition.y,
                    opacity: btnDeadAnimation ? 0 : 1,
                  }}
                  transition={{
                    // 레이아웃 이동 속도 조절
                    layout: { duration: 0.2 },
                    type:
                      effectType === "shrink"
                        ? "spring"
                        : "tween",
                    bounce: effectType === "shrink" ? 0.6 : 0,
                    stiffness:
                      effectType === "shrink" ? 100 : 0,
                    damping: effectType === "shrink" ? 8 : 0,
                    duration: 0.2,
                    ease: shootAnimation ? "easeIn" : "easeOut",
                  }}
                  whileHover={{
                    scale:
                      noButtonState === "normal"
                        ? 1.05
                        : undefined,
                  }}
                  whileTap={{
                    scale:
                      noButtonState === "normal"
                        ? 0.95
                        : undefined,
                  }}
                >
                  싫어
                  {/* 💥 폭발 이모지 부분은 동일함 */}
                  <AnimatePresence>
                    {shootAnimation && !goneAnimation && (
                      <motion.div
                        className="absolute text-6xl z-50 pointer-events-none"
                        initial={{
                          x: 0,
                          y: 0,
                          scale: 0,
                          opacity: 0,
                        }} // 버튼 내부 기준이므로 좌표 0,0
                        animate={{ scale: 1.5, opacity: 1 }}
                        exit={{ scale: 2, opacity: 0 }}
                        style={{
                          left: "50%",
                          top: "50%",
                          translateX: "-50%",
                          translateY: "-50%",
                        }}
                        transition={{ duration: 0.2 }}
                      >
                        💥
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 리볼버 효과 */}
      <AnimatePresence>
        {showGun && effectType === "shoot" && (
          <motion.div
            className="absolute text-8xl z-50"
            style={{ top: "50%", left: "50%" }}
            initial={{
              x: -200,
              y: -50,
              opacity: 0,
              rotate: -45,
              scaleX: -1,
            }}
            animate={{
              x: goneAnimation ? 100 : -100,
              y: shootAnimation ? -50 : -50,
              opacity: goneAnimation ? 0 : 1,
              rotate: goneAnimation ? -30 : -55,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            🔫
          </motion.div>
        )}
      </AnimatePresence>

      {/* OK 버튼 클릭 시 결과 */}
      <AnimatePresence>
        {showResult && (
          <motion.div
            className="flex flex-col items-center justify-center gap-6 absolute inset-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1
              className="text-2xl font-bold text-center px-4 relative z-0 mb-[-30px]"
              style={{
                color: "white",
                lineHeight: "1.5",
                fontWeight: 900,
              }}
            >
              YEY
            </h1>
            <picture>
              <source
                srcSet="https://fonts.gstatic.com/s/e/notoemoji/latest/1f60d/512.webp"
                type="image/webp"
              />
              <img
                src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f60d/512.gif"
                alt="😍"
                className="w-full h-full object-contain"
              />
            </picture>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 효과 타입 힌트 */}
      {/* <div className="absolute bottom-4 right-4 text-sm text-white opacity-70 bg-black bg-opacity-30 px-3 py-2 rounded-full">
        현재 효과:{" "}
        {effectType === "shrink" ? "축소 & 이동" : "리볼버 슛"}
      </div> */}
    </div>
  );
}