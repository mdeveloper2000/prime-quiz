const { createApp, onMounted, ref } = Vue

const app = createApp({
    
    setup() {
        
        const questions = ref([])
        const question = ref("")
        const category = ref(null)
        const questionIndex = ref(0)        
        const started = ref(false)
        const running = ref(false)
        const progressbarStep = ref(0)
        const progressbarWidth = ref(0)
        const timeStep = ref(2.5)
        const timebarWidth = ref(100)
        const totalQuestions = ref(0)
        const currentAnswer = ref("")
        const correctAnswers = ref(0)
        const interval = ref(null)
        const status = ref("")
        const showStatus = ref(false)
        
        const start = () => {
            started.value = true
            running.value = true            
            progressbarWidth.value = progressbarStep.value
            timebarWidth.value = 100
            questionIndex.value = 0
            correctAnswers.value = 0
            getQuestion(questionIndex.value)
            status.value = ""
            showStatus.value = true
        }

        const timer = () => {
            interval.value = setInterval(() => {
                if(timebarWidth.value > 0) {
                    timebarWidth.value -= timeStep.value
                }
                else {
                    clearInterval(interval.value)
                    setTimeout(() =>  {
                        checkAnswer("")
                    }, 250)                    
                }
            }, 500)
        }
        
        const getQuestion = (index) => {
            question.value = questions.value[index]                    
            currentAnswer.value = questions.value[index].correct
            setTimeout(() => {                
                running.value = true
                timer()
            }, 500)
        }

        const checkAnswer = (answer) => {                  
            if(running.value) {
                clearInterval(interval.value)
                running.value = false
                timebarWidth.value = 100                
                progressbarWidth.value += progressbarStep.value                
                if(answer === currentAnswer.value) {
                    correctAnswers.value++
                }
            }
            if(questionIndex.value + 1 < questions.value.length) {
                questionIndex.value++
                getQuestion(questionIndex.value)
            }
            else {
                running.value = false
                questionIndex.value = 0
            }
            status.value = `Você acertou ${correctAnswers.value} de ${totalQuestions.value} perguntas`
        }
        
        onMounted(() => {
            fetch("./quiz.json")
            .then((res) => res.json())
            .then((json) => {
                const categories = Object.keys(json)
                category.value = categories[0]
                questions.value = json[category.value]
                totalQuestions.value = questions.value.length
                progressbarStep.value = 100 / totalQuestions.value
            })
            .catch((error) => {
                console.log(error)
            })
        })

        return {
            question, category, questionIndex, started, running, timebarWidth, progressbarWidth,
            totalQuestions, correctAnswers, status, showStatus, start, checkAnswer
        }

    }

})

app.use(PrimeVue.Config, {
    theme: {
        preset: PrimeUIX.Themes.Aura
    }
})

app.component("p-panel", PrimeVue.Panel)
app.component("p-progressbar", PrimeVue.ProgressBar)
app.component("p-button", PrimeVue.Button)
app.component("p-skeleton", PrimeVue.Skeleton)
app.component("p-message", PrimeVue.Message)
app.mount("#app")