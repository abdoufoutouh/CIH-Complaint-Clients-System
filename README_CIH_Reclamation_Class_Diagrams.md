# CIH Reclamation Application - Diagrammes de Classes PlantUML

Ce document contient tous les diagrammes de classes PlantUML pour l'application de gestion des réclamations CIH Bank.

## 📋 Table des matières

1. [Diagramme des Modèles](#1-diagramme-des-modèles)
2. [Diagramme des Services](#2-diagramme-des-services)
3. [Diagramme des Contrôleurs](#3-diagramme-des-contrôleurs)
4. [Diagramme des Repositories](#4-diagramme-des-repositories)
5. [Diagramme des DTOs](#5-diagramme-des-dtos)
6. [Vue d'ensemble de l'Architecture](#6-vue-densemble-de-larchitecture)

---

## 1. Diagramme des Modèles

```plantuml
@startuml CIH_Reclamation_Models_Diagram

!theme plain
skinparam classAttributeIconSize 0
skinparam classFontSize 10
skinparam classFontStyle bold

' ==========================================
' ENUMS
' ==========================================
enum Role {
    ADMIN
    AGENT
    CLIENT
}

enum Etat {
    EN_ATTENTE
    EN_COURS
    RESOLUE
    REFUSER
}

enum Priorite {
    HAUTE
    MOYENNE
    BASSE
}

enum Categorie {
    ProblèmedeVirement
    CarteBancaire
    ErreursurCompte
    ProblémeApplicationMobile
    Réclamation_Frais_Bancaires
    Crédit_Prêt_Personnel
    ChèqueetCarnetdeChèques
    RetraitDABnonabouti
    Opposition_ou_Contestation
    Service_Client_Agence
    FraudeouSuspiciondActivitéFrauduleuse
    OuverturedeCompte
    FermeturedeCompte
    DocumentManquant
    Moneycall
    KHDEM
}

enum Disponibilite {
    DISPONIBLE
    OCCUPE
}

enum senderType {
    CLIENT
    AGENT
}

' ==========================================
' ENTITIES (MODELS)
' ==========================================
class Client {
    - Long id
    - String nom
    - String prenom
    - String adresse
    - String telephone
    - String email
    - String password
    - String profile_image_url
    - Role role
    - String personalEmail
    - LocalDateTime createdAt
    - List<Reclamation> reclamations
    - Admin admin
    + equals(Object o) : boolean
    + hashCode() : int
}

class Admin {
    - Long id
    - String nom
    - String prenom
    - String adresse
    - String email
    - String password
    - String profile_image_url
    - String telephone
    - Role role
    - List<Client> clients
}

class Agent {
    - Long id
    - String nom
    - String prenom
    - String adresse
    - String telephone
    - String email
    - String password
    - String profile_image_url
    - Boolean mustChangePassword
    - Role role
    - Disponibilite disponibilite
    - List<Client> clients
    - Groupe groupe
    - List<Reclamation> reclamations
}

class Groupe {
    - Long id
    - String nom
    - Date date_creation
    - List<Agent> agents
    - List<Category> categories
    + getCategoryCodes() : List<String>
}

class Category {
    - Long id
    - String code
    - String label
    - boolean active
    - boolean system
    - Groupe groupe
}

class Reclamation {
    - Long id
    - Etat etat
    - Categorie categorie
    - Priorite priorite
    - Date date
    - Date dateResolution
    - String tire
    - String description
    - String pieceJointe
    - String lien
    - LocalDateTime acceptedAt
    - Long resolvedByAgentId
    - LocalDateTime finalizedAt
    - String refusalMessage
    - LocalDateTime refusedAt
    - Client client
    - Agent agent
    - Chatbot chatbot
    + getClientId() : Long
}

class Message {
    - Long id
    - Reclamation reclamation
    - senderType senderType
    - Long senderId
    - String subject
    - String body
    - String attachmentUrl
    - String attachmentFileName
    - boolean readByAgent
    - boolean readByClient
    - LocalDateTime createdAt
    - LocalDateTime updatedAt
    + onCreate() : void
    + onUpdate() : void
}

class Reponse {
    - Long id
    - Reclamation reclamation
    - Agent agent
    - String subject
    - String description
    - String attachmentUrl
    - String attachmentFileName
    - LocalDateTime createdAt
    - LocalDateTime updatedAt
    - Boolean isRead
    + onCreate() : void
    + onUpdate() : void
    + isRead() : boolean
}

class Chatbot {
    - Long id
    - List<Reclamation> reclamations
}

class DailySubmissionCounter {
    - Long id
    - Long clientId
    - LocalDate submissionDate
    - Integer submissionCount
}

' ==========================================
' RELATIONSHIPS
' ==========================================
Client ||--o{ Reclamation : "submits"
Agent ||--o{ Reclamation : "handles"
Agent }o--|| Groupe : "belongs to"
Groupe ||--o{ Category : "contains"
Admin ||--o{ Client : "manages"
Reclamation ||--o| Reponse : "has"
Reclamation ||--o{ Message : "contains"
Agent ||--o{ Reponse : "creates"
Agent ||--o{ Message : "sends"
Client ||--o{ Message : "sends"
Chatbot ||--o{ Reclamation : "generates"

@enduml
```

---

## 2. Diagramme des Services

```plantuml
@startuml CIH_Reclamation_Services_Diagram

!theme plain
skinparam classAttributeIconSize 0
skinparam classFontSize 10
skinparam classFontStyle bold

' ==========================================
' SERVICES INTERFACES
' ==========================================
interface ReclamationService {
    + getReclamationsByAgent(Long agentId) : List<Reclamation>
    + getReclamationsByClient(Long clientId) : List<Reclamation>
    + getReclamationsByEtat(Etat etat) : List<Reclamation>
    + getReclamationByPriorite(Priorite priorite) : List<Reclamation>
    + getReclamationWithClient(Long clientId, Long reclamationId) : ReclamationWithClientDTO
    + getMonthlyResolvedStatsByAgent(Long agentId) : List<MonthlyStatDTO>
    + getReclamationByCategorie(Categorie categorie) : List<Reclamation>
    + getHistoriqueParAgent(Long agentId) : List<Reclamation>
    + getActiveReclamationsByClient(Long clientId) : List<Reclamation>
    + submitReclamation(ReclamationSubmitDTO payload, MultipartFile file) : ReclamationnDTO
    + getComplaintHistory(Long clientId, Etat status, Date startDate, Date endDate, String search, int page, int size) : PaginatedResponseDTO<ComplaintHistoryDTO>
    + refuseReclamation(Long reclamationId, Long agentId, String message) : Reclamation
    + acceptReclamation(Long reclamationId, Long agentId) : Reclamation
    + prepareResponse(Long reclamationId, Long agentId, String subject, String description, String attachmentUrl, String attachmentFileName, Boolean isFinal) : Reponse
    + getResponsesForClient(Long clientId, boolean includeRead) : List<ReclamationResponseDTO>
    + sendMessage(Long reclamationId, Long senderId, senderType st, String subject, String body, String attachmentUrl, String attachmentFileName) : Message
    + listMessages(Long reclamationId, Long requesterId, senderType requesterType) : List<MessageViewDTO>
    + getAgentInbox(Long agentId) : List<MessageViewDTO>
    + getAgentUnreadMessages(Long agentId) : List<MessageViewDTO>
    + markMessageAsReadByAgent(Long messageId, Long agentId) : void
}

interface AgentService {
    + createAgent(Agent agent) : Agent
    + updateAgent(Long id, Agent agent) : Agent
    + deleteAgent(Long id) : void
    + getAgentById(Long id) : Optional<Agent>
    + getAllAgents() : List<Agent>
    + getAgentsByGroupe(Long groupeId) : List<Agent>
}

interface CustomUserDetailsService {
    + loadUserByUsername(String email) : UserDetails
}

interface MinioService {
    + uploadFile(MultipartFile file) : String
    + deleteFile(String fileName) : void
    + getFileUrl(String fileName) : String
}

interface ComplaintRateLimitService {
    + canSubmitComplaint(Long clientId) : boolean
    + incrementSubmissionCount(Long clientId) : void
    + resetDailyCounters() : void
}

interface ChatbotService {
    + processQuestion(String question) : String
    + getChatHistory(Long clientId) : List<ChatMessageDTO>
}

interface GroupeService {
    + createGroupe(Groupe groupe) : Groupe
    + updateGroupe(Long id, Groupe groupe) : Groupe
    + deleteGroupe(Long id) : void
    + getGroupeById(Long id) : Optional<Groupe>
    + getAllGroupes() : List<Groupe>
    + getGroupeCategories(Long groupeId) : List<Category>
}

' ==========================================
' SERVICE IMPLEMENTATIONS
' ==========================================
class ReclamationServiceImpl {
    - ReclamationRepo reclamationRepo
    - ClientRepo clientRepo
    - AgentRepo agentRepo
    - MessageRepo messageRepo
    - ReponseRepo reponseRepo
    - MinioService minioService
    - Logger logger
    + getReclamationsByAgent(Long agentId) : List<Reclamation>
    + getReclamationsByClient(Long clientId) : List<Reclamation>
    + submitReclamation(ReclamationSubmitDTO payload, MultipartFile file) : ReclamationnDTO
    + refuseReclamation(Long reclamationId, Long agentId, String message) : Reclamation
    + acceptReclamation(Long reclamationId, Long agentId) : Reclamation
    + prepareResponse(Long reclamationId, Long agentId, String subject, String description, String attachmentUrl, String attachmentFileName, Boolean isFinal) : Reponse
    + sendMessage(Long reclamationId, Long senderId, senderType st, String subject, String body, String attachmentUrl, String attachmentFileName) : Message
    + listMessages(Long reclamationId, Long requesterId, senderType requesterType) : List<MessageViewDTO>
}

class AgentServiceImpl {
    - AgentRepo agentRepo
    - GroupeRepo groupeRepo
    - PasswordEncoder passwordEncoder
    + createAgent(Agent agent) : Agent
    + updateAgent(Long id, Agent agent) : Agent
    + deleteAgent(Long id) : void
    + getAgentById(Long id) : Optional<Agent>
    + getAllAgents() : List<Agent>
    + getAgentsByGroupe(Long groupeId) : List<Agent>
}

class CustomUserDetailsServiceImpl {
    - ClientRepo clientRepo
    - AgentRepo agentRepo
    - adminrepo adminRepo
    + loadUserByUsername(String email) : UserDetails
}

class MinioServiceImpl {
    - MinioClient minioClient
    - String bucketName
    + uploadFile(MultipartFile file) : String
    + deleteFile(String fileName) : void
    + getFileUrl(String fileName) : String
}

class ComplaintRateLimitServiceImpl {
    - DailySubmissionCounterRepo counterRepo
    - int maxDailySubmissions
    + canSubmitComplaint(Long clientId) : boolean
    + incrementSubmissionCount(Long clientId) : void
    + resetDailyCounters() : void
}

class ChatbotServiceImpl {
    - GeminiGenerator geminiGenerator
    - VectorStore vectorStore
    - Retriever retriever
    + processQuestion(String question) : String
    + getChatHistory(Long clientId) : List<ChatMessageDTO>
}

class GroupeServiceImpl {
    - GroupeRepo groupeRepo
    - CategoryRepo categoryRepo
    + createGroupe(Groupe groupe) : Groupe
    + updateGroupe(Long id, Groupe groupe) : Groupe
    + deleteGroupe(Long id) : void
    + getGroupeById(Long id) : Optional<Groupe>
    + getAllGroupes() : List<Groupe>
    + getGroupeCategories(Long groupeId) : List<Category>
}

' ==========================================
' RELATIONSHIPS
' ==========================================
ReclamationServiceImpl ..|> ReclamationService : "implements"
AgentServiceImpl ..|> AgentService : "implements"
CustomUserDetailsServiceImpl ..|> CustomUserDetailsService : "implements"
MinioServiceImpl ..|> MinioService : "implements"
ComplaintRateLimitServiceImpl ..|> ComplaintRateLimitService : "implements"
ChatbotServiceImpl ..|> ChatbotService : "implements"
GroupeServiceImpl ..|> GroupeService : "implements"

ReclamationServiceImpl ..> MinioService : "uses"
ReclamationServiceImpl ..> ComplaintRateLimitService : "uses"

@enduml
```

---

## 3. Diagramme des Contrôleurs

```plantuml
@startuml CIH_Reclamation_Controllers_Diagram

!theme plain
skinparam classAttributeIconSize 0
skinparam classFontSize 10
skinparam classFontStyle bold

' ==========================================
' CONTROLLERS
' ==========================================
class AdminController {
    - ReclamationService reclamationService
    - AgentService agentService
    - PasswordEncoder passwordEncoder
    - ObjectMapper objectMapper
    + getDashboardStats() : ResponseEntity<AdminDashboardStatsDTO>
    + getAgentPerformance() : ResponseEntity<List<AgentPerformanceDTO>>
    + getAgentStats(Long agentId) : ResponseEntity<AgentStatsDTO>
    + getMonthlyStats() : ResponseEntity<List<MonthlyStatDTO>>
    + createAgent(AgentDTO agentDTO) : ResponseEntity<AgentDTO>
    + updateAgent(Long id, AgentDTO agentDTO) : ResponseEntity<AgentDTO>
    + deleteAgent(Long id) : ResponseEntity<Void>
    + getAllAgents() : ResponseEntity<List<AgentDTO>>
    + getAgentsByGroupe(Long groupeId) : ResponseEntity<List<AgentDTO>>
    + getGroupes() : ResponseEntity<List<Groupe>>
    + createGroupe(Groupe groupe) : ResponseEntity<Groupe>
    + updateGroupe(Long id, Groupe groupe) : ResponseEntity<Groupe>
    + deleteGroupe(Long id) : ResponseEntity<Void>
    + getGroupeCategories(Long groupeId) : ResponseEntity<List<Category>>
}

class ClientController {
    - ReclamationService reclamationService
    - ClientRepo clientRepo
    - JwtUtil jwtUtil
    - PasswordEncoder passwordEncoder
    - MinioService minioService
    + submitReclamation(ReclamationSubmitDTO payload, MultipartFile file) : ResponseEntity<ReclamationnDTO>
    + getComplaintHistory(Long clientId, Etat status, Date startDate, Date endDate, String search, int page, int size) : ResponseEntity<PaginatedResponseDTO<ComplaintHistoryDTO>>
    + getReclamationDetails(Long clientId, Long reclamationId) : ResponseEntity<ReclamationWithClientDTO>
    + getActiveReclamations(Long clientId) : ResponseEntity<List<ReclamationnDTO>>
    + updateProfile(Long clientId, ClientSignupRequest request) : ResponseEntity<Client>
    + uploadProfileImage(Long clientId, MultipartFile file) : ResponseEntity<String>
    + getResponses(Long clientId, boolean includeRead) : ResponseEntity<List<ReclamationResponseDTO>>
    + getMessages(Long clientId, Long reclamationId) : ResponseEntity<List<MessageViewDTO>>
    + sendMessage(Long clientId, SendMessageRequest request) : ResponseEntity<Message>
    + markMessageAsRead(Long clientId, Long messageId) : ResponseEntity<Void>
}

class AgentController {
    - ReclamationService reclamationService
    - AgentService agentService
    - JwtUtil jwtUtil
    + getAssignedReclamations(Long agentId) : ResponseEntity<List<ReclamationnDTO>>
    + getReclamationDetails(Long agentId, Long reclamationId) : ResponseEntity<ReclamationWithClientDTO>
    + acceptReclamation(Long agentId, Long reclamationId) : ResponseEntity<ReclamationnDTO>
    + refuseReclamation(Long agentId, Long reclamationId, String message) : ResponseEntity<ReclamationnDTO>
    + prepareResponse(Long agentId, Long reclamationId, PrepareReponseRequest request) : ResponseEntity<Reponse>
    + getAgentInbox(Long agentId) : ResponseEntity<List<MessageViewDTO>>
    + getUnreadMessages(Long agentId) : ResponseEntity<List<MessageViewDTO>>
    + sendMessage(Long agentId, SendMessageRequest request) : ResponseEntity<Message>
    + markMessageAsRead(Long agentId, Long messageId) : ResponseEntity<Void>
    + getMonthlyStats(Long agentId) : ResponseEntity<List<MonthlyStatDTO>>
    + updatePassword(Long agentId, String newPassword) : ResponseEntity<Void>
    + getHistorique(Long agentId) : ResponseEntity<List<ReclamationnDTO>>
}

class AuthController {
    - CustomUserDetailsService userDetailsService
    - JwtUtil jwtUtil
    - PasswordEncoder passwordEncoder
    - ClientRepo clientRepo
    + login(LoginRequest request) : ResponseEntity<LoginResponse>
    + signup(ClientSignupRequest request) : ResponseEntity<Client>
    + validateToken(String token) : ResponseEntity<Map<String, Object>>
    + refreshToken(String token) : ResponseEntity<LoginResponse>
}

class ChatbotController {
    - ChatbotService chatbotService
    + chat(ChatRequestDTO request) : ResponseEntity<ChatResponseDTO>
    + getChatHistory(Long clientId) : ResponseEntity<List<ChatMessageDTO>>
    + getAvailableCategories() : ResponseEntity<List<Category>>
}

class MessageController {
    - ReclamationService reclamationService
    - JwtUtil jwtUtil
    + sendMessage(SendMessageRequest request) : ResponseEntity<Message>
    + getMessages(Long reclamationId, Long requesterId, senderType requesterType) : ResponseEntity<List<MessageViewDTO>>
    + markAsRead(Long messageId, Long userId, senderType userType) : ResponseEntity<Void>
    + getAgentInbox(Long agentId) : ResponseEntity<List<MessageViewDTO>>
    + getUnreadCount(Long userId, senderType userType) : ResponseEntity<Integer>
}

class FileController {
    - MinioService minioService
    + uploadFile(MultipartFile file) : ResponseEntity<String>
    + downloadFile(String fileName) : ResponseEntity<Resource>
    + deleteFile(String fileName) : ResponseEntity<Void>
    + getFileInfo(String fileName) : ResponseEntity<FileInfoDTO>
}

class GroupeController {
    - GroupeService groupeService
    + getAllGroupes() : ResponseEntity<List<Groupe>>
    + createGroupe(Groupe groupe) : ResponseEntity<Groupe>
    + updateGroupe(Long id, Groupe groupe) : ResponseEntity<Groupe>
    + deleteGroupe(Long id) : ResponseEntity<Void>
    + getGroupeCategories(Long groupeId) : ResponseEntity<List<Category>>
    + getGroupeAgents(Long groupeId) : ResponseEntity<List<Agent>>
}

class ReclamationController {
    - ReclamationService reclamationService
    + getAllReclamations() : ResponseEntity<List<Reclamation>>
    + getReclamationById(Long id) : ResponseEntity<Reclamation>
    + updateReclamation(Long id, UpdateReclamationDTO dto) : ResponseEntity<Reclamation>
    + deleteReclamation(Long id) : ResponseEntity<Void>
    + getReclamationsByEtat(Etat etat) : ResponseEntity<List<Reclamation>>
    + getReclamationsByPriorite(Priorite priorite) : ResponseEntity<List<Reclamation>>
    + getReclamationsByCategorie(Categorie categorie) : ResponseEntity<List<Reclamation>>
}

' ==========================================
' RELATIONSHIPS
' ==========================================
AdminController ..> ReclamationService : "uses"
AdminController ..> AgentService : "uses"
AdminController ..> GroupeService : "uses"

ClientController ..> ReclamationService : "uses"
ClientController ..> ClientRepo : "uses"
ClientController ..> MinioService : "uses"

AgentController ..> ReclamationService : "uses"
AgentController ..> AgentService : "uses"

AuthController ..> CustomUserDetailsService : "uses"
AuthController ..> JwtUtil : "uses"
AuthController ..> ClientRepo : "uses"

ChatbotController ..> ChatbotService : "uses"

MessageController ..> ReclamationService : "uses"
MessageController ..> JwtUtil : "uses"

FileController ..> MinioService : "uses"

GroupeController ..> GroupeService : "uses"

ReclamationController ..> ReclamationService : "uses"

@enduml
```

---

## 4. Diagramme des Repositories

```plantuml
@startuml CIH_Reclamation_Repositories_Diagram

!theme plain
skinparam classAttributeIconSize 0
skinparam classFontSize 10
skinparam classFontStyle bold

' ==========================================
' REPOSITORIES
' ==========================================
interface ReclamationRepo {
    + findAll() : List<Reclamation>
    + findByAgentId(Long agentId) : List<Reclamation>
    + findByClientId(Long clientId) : List<Reclamation>
    + findByEtat(Etat etat) : List<Reclamation>
    + findByPriorite(Priorite priorite) : List<Reclamation>
    + findReclamationByCategorie(Categorie categorie) : List<Reclamation>
    + findByClientIdAndReclamationId(Long clientId, Long reclamationId) : Optional<Reclamation>
    + findByClientIdAndReclamationIdWithResponse(Long clientId, Long reclamationId) : Optional<Reclamation>
    + findByDateBetween(Date startDate, Date endDate) : List<Reclamation>
    + countByAgentIdAndEtat(Long agentId, Etat etat) : Long
    + findByAgentIdAndEtat(Long agentId, Etat etat) : List<Reclamation>
    + findActiveReclamationsByClient(Long clientId) : List<Reclamation>
}

interface ClientRepo {
    + findByEmail(String email) : Optional<Client>
    + existsByEmail(String email) : boolean
    + save(Client client) : Client
    + findById(Long id) : Optional<Client>
    + findAll() : List<Client>
    + findByAdminId(Long adminId) : List<Client>
    + countByCreatedAtBetween(LocalDateTime start, LocalDateTime end) : Long
}

interface AgentRepo {
    + findByEmail(String email) : Optional<Agent>
    + findByGroupeId(Long groupeId) : List<Agent>
    + findByDisponibilite(Disponibilite disponibilite) : List<Agent>
    + findById(Long id) : Optional<Agent>
    + findAll() : List<Agent>
    + findByRole(Role role) : List<Agent>
    + findByMustChangePassword(Boolean mustChangePassword) : List<Agent>
    + countByDisponibilite(Disponibilite disponibilite) : Long
}

interface adminrepo {
    + findFirstByEmail(String email) : Admin
    + findAllByEmail(String email) : List<Admin>
    + findById(Long id) : Optional<Admin>
    + findAll() : List<Admin>
    + findByRole(Role role) : List<Admin>
}

interface MessageRepo {
    + findByReclamationId(Long reclamationId) : List<Message>
    + findBySenderIdAndSenderType(Long senderId, senderType senderType) : List<Message>
    + findUnreadByAgent(Long agentId) : List<Message>
    + findUnreadByClient(Long clientId) : List<Message>
    + findByReclamationIdOrderByCreatedAtDesc(Long reclamationId) : List<Message>
    + countUnreadByAgent(Long agentId) : Long
    + countUnreadByClient(Long clientId) : Long
    + findByCreatedAtBetween(LocalDateTime start, LocalDateTime end) : List<Message>
}

interface ReponseRepo {
    + findByReclamationId(Long reclamationId) : Optional<Reponse>
    + findByAgentId(Long agentId) : List<Reponse>
    + findByReclamationIdAndAgentId(Long reclamationId, Long agentId) : Optional<Reponse>
    + findByIsRead(Boolean isRead) : List<Reponse>
    + findByCreatedAtBetween(LocalDateTime start, LocalDateTime end) : List<Reponse>
    + countByAgentId(Long agentId) : Long
    + countByReclamationId(Long reclamationId) : Long
}

interface chatbotrepo {
    + findById(Long id) : Optional<Chatbot>
    + findAll() : List<Chatbot>
    + save(Chatbot chatbot) : Chatbot
}

interface GroupeRepo {
    + findById(Long id) : Optional<Groupe>
    + findAll() : List<Groupe>
    + findByNom(String nom) : Optional<Groupe>
    + findByDateCreationBetween(Date start, Date end) : List<Groupe>
    + count() : Long
}

interface CategoryRepo {
    + findByGroupeId(Long groupeId) : List<Category>
    + findByCode(String code) : Optional<Category>
    + findByActive(Boolean active) : List<Category>
    + findBySystem(Boolean system) : List<Category>
    + findByGroupeIdAndActive(Long groupeId, Boolean active) : List<Category>
    + countByGroupeId(Long groupeId) : Long
}

interface DailySubmissionCounterRepo {
    + findByClientIdAndSubmissionDate(Long clientId, LocalDate submissionDate) : Optional<DailySubmissionCounter>
    + findBySubmissionDate(LocalDate submissionDate) : List<DailySubmissionCounter>
    + findByClientId(Long clientId) : List<DailySubmissionCounter>
    + deleteBySubmissionDateBefore(LocalDate date) : void
    + countBySubmissionDate(LocalDate submissionDate) : Long
}

' ==========================================
' RELATIONSHIPS
' ==========================================
ReclamationRepo ..> Reclamation : "manages"
ClientRepo ..> Client : "manages"
AgentRepo ..> Agent : "manages"
adminrepo ..> Admin : "manages"
MessageRepo ..> Message : "manages"
ReponseRepo ..> Reponse : "manages"
chatbotrepo ..> Chatbot : "manages"
GroupeRepo ..> Groupe : "manages"
CategoryRepo ..> Category : "manages"
DailySubmissionCounterRepo ..> DailySubmissionCounter : "manages"

@enduml
```

---

## 5. Diagramme des DTOs

```plantuml
@startuml CIH_Reclamation_DTOs_Diagram

!theme plain
skinparam classAttributeIconSize 0
skinparam classFontSize 10
skinparam classFontStyle bold

' ==========================================
' REQUEST DTOs
' ==========================================
class ReclamationSubmitDTO {
    - String titre
    - String description
    - Categorie categorie
    - Long clientId
    - String lien
    - Priorite priorite
}

class ClientSignupRequest {
    - String nom
    - String prenom
    - String email
    - String password
    - String telephone
    - String adresse
    + getNom() : String
    + setNom(String nom) : void
    + getPrenom() : String
    + setPrenom(String prenom) : void
    + getEmail() : String
    + setEmail(String email) : void
    + getPassword() : String
    + setPassword(String password) : void
    + getTelephone() : String
    + setTelephone(String telephone) : void
    + getAdresse() : String
    + setAdresse(String adresse) : void
}

class ChatRequestDTO {
    - String question
}

class LoginRequest {
    - String email
    - String password
}

class PrepareReponseRequest {
    - String subject
    - String description
    - String attachmentUrl
    - String attachmentFileName
    - Boolean isFinal
}

class SendMessageRequest {
    - Long reclamationId
    - String subject
    - String body
    - String attachmentUrl
    - String attachmentFileName
}

class UpdateReclamationDTO {
    - Etat etat
    - Priorite priorite
    - String description
    - String refusalMessage
}

' ==========================================
' RESPONSE DTOs
' ==========================================
class ReclamationnDTO {
    - Long id
    - String titre
    - String description
    - Categorie categorie
    - Priorite priorite
    - Etat etat
    - AgentSummaryDTO agent
    - Long clientId
    - String pieceJointe
    - Date date
    - String lien
}

class LoginResponse {
    - String token
    - String role
    - Long userId
    - String email
    - String nom
    - String prenom
}

class ChatResponseDTO {
    - String answer
    - String question
    - LocalDateTime timestamp
    - String category
}

class AgentSummaryDTO {
    - Long id
    - String nom
    - String prenom
    - String email
    - Disponibilite disponibilite
    - Groupe groupe
}

class ReclamationWithClientDTO {
    - Long id
    - String titre
    - String description
    - Categorie categorie
    - Priorite priorite
    - Etat etat
    - Date date
    - Date dateResolution
    - String pieceJointe
    - String lien
    - ClientDTO client
    - AgentSummaryDTO agent
    - ReponseViewDTO reponse
    - List<MessageViewDTO> messages
}

class ClientDTO {
    - Long id
    - String nom
    - String prenom
    - String email
    - String telephone
    - String adresse
    - String profile_image_url
    - LocalDateTime createdAt
}

class ReponseViewDTO {
    - Long id
    - String subject
    - String description
    - String attachmentUrl
    - String attachmentFileName
    - LocalDateTime createdAt
    - LocalDateTime updatedAt
    - Boolean isRead
    - AgentSummaryDTO agent
}

class MessageViewDTO {
    - Long id
    - String subject
    - String body
    - String attachmentUrl
    - String attachmentFileName
    - senderType senderType
    - Long senderId
    - String senderName
    - LocalDateTime createdAt
    - LocalDateTime updatedAt
    - boolean readByAgent
    - boolean readByClient
}

class ComplaintHistoryDTO {
    - Long id
    - String titre
    - String description
    - Categorie categorie
    - Priorite priorite
    - Etat etat
    - Date date
    - Date dateResolution
    - String pieceJointe
    - AgentSummaryDTO agent
    - ReponseViewDTO reponse
}

class PaginatedResponseDTO<T> {
    - List<T> content
    - int page
    - int size
    - long totalElements
    - int totalPages
    - boolean first
    - boolean last
    - boolean hasNext
    - boolean hasPrevious
}

class MonthlyStatDTO {
    - String month
    - Long count
    - String agentName
    - Long agentId
}

class AdminDashboardStatsDTO {
    - Long totalReclamations
    - Long pendingReclamations
    - Long resolvedReclamations
    - Long refusedReclamations
    - Long totalAgents
    - Long availableAgents
    - Long totalClients
    - List<MonthlyStatDTO> monthlyStats
}

class AgentPerformanceDTO {
    - Long agentId
    - String agentName
    - Long totalReclamations
    - Long resolvedReclamations
    - Long pendingReclamations
    - Long refusedReclamations
    - Double resolutionRate
    - Double averageResolutionTime
}

class AgentStatsDTO {
    - Long agentId
    - String agentName
    - Long totalReclamations
    - Long resolvedReclamations
    - Long pendingReclamations
    - Long refusedReclamations
    - List<MonthlyStatDTO> monthlyStats
    - Double averageResolutionTime
    - Disponibilite disponibilite
}

class ChatMessageDTO {
    - Long id
    - String question
    - String answer
    - LocalDateTime timestamp
    - String category
    - Long clientId
}

class FileInfoDTO {
    - String fileName
    - String fileUrl
    - Long fileSize
    - String contentType
    - LocalDateTime uploadDate
}

class ReclamationResponseDTO {
    - Long reclamationId
    - String titre
    - String description
    - Categorie categorie
    - Priorite priorite
    - Etat etat
    - Date date
    - ReponseViewDTO reponse
    - List<MessageViewDTO> messages
}

' ==========================================
' RELATIONSHIPS
' ==========================================
ReclamationSubmitDTO ..> Reclamation : "maps to"
ReclamationnDTO ..> Reclamation : "maps from"
ClientSignupRequest ..> Client : "maps to"
ClientDTO ..> Client : "maps from"
AgentSummaryDTO ..> Agent : "maps from"
ReclamationWithClientDTO ..> Reclamation : "maps from"
ReclamationWithClientDTO ..> ClientDTO : "contains"
ReclamationWithClientDTO ..> AgentSummaryDTO : "contains"
ReclamationWithClientDTO ..> ReponseViewDTO : "contains"
ReclamationWithClientDTO ..> MessageViewDTO : "contains"
ComplaintHistoryDTO ..> Reclamation : "maps from"
ComplaintHistoryDTO ..> AgentSummaryDTO : "contains"
ComplaintHistoryDTO ..> ReponseViewDTO : "contains"
AdminDashboardStatsDTO ..> MonthlyStatDTO : "contains"
AgentPerformanceDTO ..> Agent : "maps from"
AgentStatsDTO ..> Agent : "maps from"
ChatMessageDTO ..> Chatbot : "maps from"

@enduml
```

---

## 6. Vue d'ensemble de l'Architecture

```plantuml
@startuml CIH_Reclamation_Architecture_Overview

!theme plain
skinparam classAttributeIconSize 0
skinparam classFontSize 10
skinparam classFontStyle bold

' ==========================================
' ARCHITECTURE OVERVIEW
' ==========================================
package "Frontend (React)" {
    [Client Dashboard]
    [Agent Dashboard]
    [Admin Dashboard]
    [Authentication]
    [File Upload]
}

package "Backend (Spring Boot)" {
    package "Controllers Layer" {
        [AdminController]
        [ClientController]
        [AgentController]
        [AuthController]
        [ChatbotController]
        [MessageController]
        [FileController]
        [GroupeController]
    }
    
    package "Services Layer" {
        [ReclamationService]
        [AgentService]
        [CustomUserDetailsService]
        [MinioService]
        [ComplaintRateLimitService]
        [ChatbotService]
        [GroupeService]
    }
    
    package "Repositories Layer" {
        [ReclamationRepo]
        [ClientRepo]
        [AgentRepo]
        [AdminRepo]
        [MessageRepo]
        [ReponseRepo]
        [ChatbotRepo]
        [GroupeRepo]
        [CategoryRepo]
    }
    
    package "Models Layer" {
        [Client]
        [Admin]
        [Agent]
        [Reclamation]
        [Message]
        [Reponse]
        [Chatbot]
        [Groupe]
        [Category]
        [DailySubmissionCounter]
    }
}

package "External Services" {
    [MinIO Storage]
    [MySQL Database]
    [Gemini AI]
    [Email Service]
}

package "DTOs" {
    [Request DTOs]
    [Response DTOs]
    [View DTOs]
}

' ==========================================
' RELATIONSHIPS
' ==========================================
[Client Dashboard] --> [ClientController]
[Agent Dashboard] --> [AgentController]
[Admin Dashboard] --> [AdminController]
[Authentication] --> [AuthController]
[File Upload] --> [FileController]

[AdminController] --> [ReclamationService]
[AdminController] --> [AgentService]
[ClientController] --> [ReclamationService]
[AgentController] --> [ReclamationService]
[AuthController] --> [CustomUserDetailsService]
[ChatbotController] --> [ChatbotService]
[MessageController] --> [ReclamationService]
[FileController] --> [MinioService]
[GroupeController] --> [GroupeService]

[ReclamationService] --> [ReclamationRepo]
[ReclamationService] --> [ClientRepo]
[ReclamationService] --> [AgentRepo]
[ReclamationService] --> [MessageRepo]
[ReclamationService] --> [ReponseRepo]
[AgentService] --> [AgentRepo]
[CustomUserDetailsService] --> [ClientRepo]
[CustomUserDetailsService] --> [AgentRepo]
[CustomUserDetailsService] --> [AdminRepo]
[MinioService] --> [MinIO Storage]
[ChatbotService] --> [Gemini AI]
[GroupeService] --> [GroupeRepo]

[ReclamationRepo] --> [Reclamation]
[ClientRepo] --> [Client]
[AgentRepo] --> [Agent]
[AdminRepo] --> [Admin]
[MessageRepo] --> [Message]
[ReponseRepo] --> [Reponse]
[ChatbotRepo] --> [Chatbot]
[GroupeRepo] --> [Groupe]
[CategoryRepo] --> [Category]

[Reclamation] --> [MySQL Database]
[Client] --> [MySQL Database]
[Agent] --> [MySQL Database]
[Admin] --> [MySQL Database]
[Message] --> [MySQL Database]
[Reponse] --> [MySQL Database]
[Chatbot] --> [MySQL Database]
[Groupe] --> [MySQL Database]
[Category] --> [MySQL Database]

[Request DTOs] --> [Controllers Layer]
[Response DTOs] --> [Controllers Layer]
[View DTOs] --> [Controllers Layer]

@enduml
```

---

## 📚 Technologies utilisées

- **Backend**: Spring Boot 3.5.3, Java 17
- **Base de données**: MySQL avec JPA/Hibernate
- **Sécurité**: Spring Security avec JWT
- **Stockage**: MinIO pour les fichiers
- **IA**: Gemini AI pour le chatbot
- **Frontend**: React avec Vite
- **Outils**: Lombok, Validation, Maven

## 🔧 Utilisation des diagrammes

Pour utiliser ces diagrammes PlantUML :

1. Copiez le code PlantUML de chaque section
2. Collez-le dans un éditeur PlantUML (comme plantuml.com)
3. Ou utilisez un plugin PlantUML dans votre IDE
4. Générez les diagrammes pour visualiser l'architecture

Ces diagrammes représentent fidèlement l'architecture complète de votre application de gestion des réclamations CIH Bank.
