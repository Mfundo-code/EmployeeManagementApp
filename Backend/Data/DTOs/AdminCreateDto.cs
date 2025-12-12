namespace Backend.Data.DTOs
{
    public class AdminCreateDto
    {
        public string Email { get; set; } = "admin@company.com";
        public string Password { get; set; } = "Admin123!";
        public string FirstName { get; set; } = "System";
        public string LastName { get; set; } = "Administrator";
    }
}