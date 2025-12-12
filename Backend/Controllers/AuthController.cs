using Microsoft.AspNetCore.Mvc;
using Backend.Services;
using Backend.Data.DTOs;
using Microsoft.AspNetCore.Authorization;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            var result = await _authService.LoginAsync(loginDto);

            if (result == null)
            {
                return Unauthorized(new { message = "Invalid email or password" });
            }

            return Ok(result);
        }

        [HttpGet("user/{id}")]
        [Authorize]
        public async Task<IActionResult> GetUserInfo(int id)
        {
            var userInfo = await _authService.GetUserInfoAsync(id);

            if (userInfo == null)
            {
                return NotFound(new { message = "User not found" });
            }

            return Ok(userInfo);
        }

        [HttpGet("check-admin")]
        public async Task<IActionResult> CheckAdminExists()
        {
            var exists = await _authService.IsAdminExistsAsync();
            return Ok(new { adminExists = exists });
        }
    }
}