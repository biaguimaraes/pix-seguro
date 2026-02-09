package com.pixseguro.simulator.service;

import com.pixseguro.simulator.model.SimulationScenario;
import com.pixseguro.simulator.repository.SimulationScenarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.util.Arrays;

@Service
public class DataInitializationService implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializationService.class);

    @Autowired
    private SimulationScenarioRepository scenarioRepository;

    @Override
    public void run(String... args) throws Exception {
        if (scenarioRepository.count() == 0) {
            logger.info("Initializing simulation scenarios...");
            createInitialScenarios();
            logger.info("Simulation scenarios initialized successfully");
        }
    }

    private void createInitialScenarios() {
        // Scenario 1: Fake Purchase - Beginner
        SimulationScenario scenario1 = new SimulationScenario();
        scenario1.setTitle("Compra Urgente Online");
        scenario1.setDescription("Golpe de compra inexistente com urgência");
        scenario1.setScenarioText("Você recebeu uma mensagem no WhatsApp: 'Olá! Vi que você estava interessado no iPhone 13. Tenho um aqui por R$ 2.500 (preço normal R$ 4.000). Preciso vender hoje! Faça o Pix agora: 11999887766. Mando a foto depois!'");
        scenario1.setFraudType(SimulationScenario.FraudType.FAKE_PURCHASE);
        scenario1.setDifficultyLevel(SimulationScenario.DifficultyLevel.BEGINNER);
        scenario1.setRiskLevel(4);
        scenario1.setCorrectAction("NÃO TRANSFERIR");
        scenario1.setOptions(Arrays.asList(
            "Fazer o Pix imediatamente para garantir o produto",
            "Pedir para ver o produto pessoalmente antes de pagar",
            "Não fazer a transferência - é muito suspeito",
            "Pedir desconto adicional"
        ));
        scenario1.setCorrectOptionIndex(2);
        scenario1.setExplanation("Esta é uma situação clássica de golpe! Sinais de alerta: preço muito baixo, urgência excessiva, pedido de Pix antecipado sem garantias.");
        scenario1.setWarningSigns("• Preço muito abaixo do mercado\n• Pressão por urgência\n• Pedido de pagamento antecipado\n• Contato apenas por WhatsApp\n• Promessa de envio posterior");
        scenario1.setPreventionTips("• Sempre veja o produto pessoalmente\n• Desconfie de preços muito baixos\n• Use plataformas seguras de compra\n• Nunca pague antecipado para desconhecidos");

        // Scenario 2: Phishing - Intermediate
        SimulationScenario scenario2 = new SimulationScenario();
        scenario2.setTitle("Problema na Conta Bancária");
        scenario2.setDescription("Tentativa de phishing bancário");
        scenario2.setScenarioText("Você recebe um SMS: 'BANCO BRASIL: Sua conta foi bloqueada por atividade suspeita. Acesse urgentemente: bb-seguranca.com.br/desbloqueio e confirme seus dados para reativar. Prazo: 2 horas.'");
        scenario2.setFraudType(SimulationScenario.FraudType.PHISHING);
        scenario2.setDifficultyLevel(SimulationScenario.DifficultyLevel.INTERMEDIATE);
        scenario2.setRiskLevel(5);
        scenario2.setCorrectAction("NÃO ACESSAR O LINK");
        scenario2.setOptions(Arrays.asList(
            "Acessar o link imediatamente para resolver o problema",
            "Ligar para o banco usando o número oficial para verificar",
            "Ignorar a mensagem completamente",
            "Encaminhar para amigos perguntando se é verdade"
        ));
        scenario2.setCorrectOptionIndex(1);
        scenario2.setExplanation("Bancos nunca pedem dados por SMS ou links suspeitos. O correto é sempre entrar em contato pelo canal oficial.");
        scenario2.setWarningSigns("• URL suspeita (não é o site oficial)\n• Urgência excessiva\n• Pedido de dados pessoais\n• Ameaça de bloqueio\n• SMS não solicitado");
        scenario2.setPreventionTips("• Sempre use canais oficiais do banco\n• Verifique URLs cuidadosamente\n• Bancos não pedem dados por SMS\n• Em caso de dúvida, ligue para o banco");

        // Scenario 3: Social Engineering - Advanced
        SimulationScenario scenario3 = new SimulationScenario();
        scenario3.setTitle("Emergência Familiar");
        scenario3.setDescription("Golpe de engenharia social com urgência familiar");
        scenario3.setScenarioText("Você recebe uma ligação: 'Alô, é da família Silva? Seu filho João sofreu um acidente e está no hospital. Precisa de R$ 3.000 urgente para a cirurgia. Pode fazer um Pix para 11987654321? Ele está inconsciente e não pode falar.'");
        scenario3.setFraudType(SimulationScenario.FraudType.SOCIAL_ENGINEERING);
        scenario3.setDifficultyLevel(SimulationScenario.DifficultyLevel.ADVANCED);
        scenario3.setRiskLevel(5);
        scenario3.setCorrectAction("VERIFICAR ANTES DE TRANSFERIR");
        scenario3.setOptions(Arrays.asList(
            "Fazer o Pix imediatamente - é uma emergência!",
            "Tentar ligar para o filho primeiro para confirmar",
            "Pedir mais detalhes sobre o hospital e médico",
            "Desligar e verificar com outros familiares"
        ));
        scenario3.setCorrectOptionIndex(3);
        scenario3.setExplanation("Golpistas usam emergências falsas para criar pressão emocional. Sempre verifique a informação antes de agir.");
        scenario3.setWarningSigns("• Urgência extrema\n• Pedido de dinheiro imediato\n• Impossibilidade de falar com a 'vítima'\n• Detalhes vagos sobre a situação\n• Pressão emocional");
        scenario3.setPreventionTips("• Sempre verifique emergências com outros familiares\n• Tente contato direto com a pessoa\n• Desconfie de urgências por telefone\n• Mantenha a calma em situações emocionais");

        scenarioRepository.saveAll(Arrays.asList(scenario1, scenario2, scenario3));
    }
}
