# 🛣️ Rodovia Inteligente Segura (IoT)

O projeto **Rodovia Inteligente Segura** é um sistema de monitoramento viário baseado em Internet das Coisas (IoT), desenvolvido para mitigar acidentes de trânsito em pontos críticos de rodovias (como curvas perigosas, cruzamentos ou trechos próximos a fazendas e matas). A plataforma utiliza sensores de movimento e ultrassônicos para detectar em tempo real a presença de animais, pedestres e obstáculos na pista, filtrando falsos alarmes e acionando alertas sonoros e visuais instantâneos.


---


## 🚀 Funcionalidades Principais

* **Detecção em Múltiplas Alturas:** Utilização de dois sensores PIR para captar tanto movimentações próximas ao chão (animais pequenos) quanto objetos e pedestres maiores.

* **Filtro de Falsos Positivos por Velocidade:** Cálculo físico da velocidade dos elementos detectados para ignorar ruídos cotidianos inerentes a rodovias, como sacolas plásticas flutuantes ou pássaros em voo rápido.

* **Alertas Inteligentes Imediatos:** Disparo de sinalizadores visuais (LEDs) e alertas auditivos (Buzzer) baseados na criticidade e tipo do objeto na via.

* **Monitoramento em Tempo Real:** Conexão estável a um Broker MQTT com envio contínuo das métricas para uma dashboard responsiva de controle.


---


## 🛠️ Componentes do Projeto

O hardware foi estruturado em matrizes de contato (protoboards) sem a necessidade de soldagem inicial:

| Componente | Função |
| --- | --- |
| **Microcontrolador Raspberry Pi Pico W** | O "cérebro" do sistema. Processa a lógica local e gerencia a conectividade Wi-Fi e MQTT. |
| **02 Sensores de Movimento PIR** | Posicionados estrategicamente para capturar o fluxo cinemático nas laterais da via.|
| **02 Sensores Ultrassônicos HC-SR04** | Medem a variação da distância para o cálculo ativo da velocidade do corpo estranho.|
| **Buzzer Ativo (PWM)** | Emissor do aviso sonoro de criticidade aos condutores e pedestres.|
| **LED Vermelho Padrão** | Indicativo visual intermitente de perigo iminente ou necessidade de frenagem preventiva. |
| **Resistores e Jumpers** | Responsáveis pela limitação da corrente elétrica (proteção de GPIOs) e interconexão dos pinos. |


---


## 💻 Arquitetura do Software e Lógica do Código

O firmware do protótipo foi programado em **MicroPython**. O núcleo algorítmico opera sob a seguinte lógica física:

1. **Medição de Distância:** Calcula o tempo de resposta do pulso ultrassônico ($t$) para converter em distância em centímetros através da equação padrão da velocidade do som:

$$\text{Distância} = \frac{\Delta t \times 0.0343}{2}$$

2. **Cálculo da Velocidade:** Realiza duas amostragens intervaladas por um delta de tempo fixo (50ms) para extrair a velocidade instantânea em $\text{cm/ms}$.

3. **Classificação das Ocorrências:**
* **Entre $0.005$ e $0.040 \text{ cm/ms}$:** Classificado como **Animal Silvestre** $\rightarrow$ Ativa LED Vermelho e aciona o Buzzer.

* **Entre $0.040$ e $0.200 \text{ cm/ms}$:** Classificado como **Veículo na pista/obstáculo**.

* **Outros intervalos:** Filtrados como **Objeto comum ou ruído atmosférico** $\rightarrow$ Nenhuma ação crítica disparada.


---


## 📡 Integração e Desafios Superados

* **Broker MQTT Estável:** Para mitigar falhas de conexão em tempo real críticas a um sistema de segurança, o código-fonte incorpora uma função dedicada de reconexão automática baseada em laços condicionais (`try/except` / loops estruturados).

* **Gargalos no Front-End:** Diante do fluxo volumoso de dados síncronos lidos pelos pinos da Raspberry Pi, foi aplicada uma filtragem rígida direto no envio do microcontrolador e gerência inteligente de estado no painel de controle, eliminando travamentos de interface.


---


## 📁 Links e Referências do Protótipo

* **Simulação Virtual Ativa:** Acesse o circuito interativo direto no [Wokwi](https://wokwi.com/projects/466551462066482177).

* **Desenvolvedores (3º Ano B - SESI/SENAI Salto):** Eduardo Henrique, Enzo Antônio, Heloísa Gabrielly e Pedro da Silva.